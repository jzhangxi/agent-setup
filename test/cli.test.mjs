import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { main, parseFlags } from '../lib/cli.mjs';

const cwd = resolve('proyecto con espacios & signos');
const powershell = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File'];
const script = (path) => fileURLToPath(new URL('../windows/' + path, import.meta.url));

function entorno({ tty = true, respuestas = [], resultados = [] } = {}) {
  const llamadas = [];
  const salida = [];
  const pasos = [];
  const opciones = {
    cwd,
    tty,
    print: (mensaje) => salida.push(mensaje),
    error: (mensaje) => salida.push(mensaje),
    spawn: (...args) => {
      llamadas.push(args);
      pasos.push('spawn');
      return resultados.shift() ?? { status: 0 };
    },
    readline: () => ({
      once() {},
      async question(pregunta) {
        assert.ok(respuestas.length, 'Pregunta inesperada');
        pasos.push(pregunta);
        return respuestas.shift();
      },
      close() {},
    }),
  };
  return { llamadas, salida, pasos, ejecutar: (args) => main(args, opciones) };
}

test('interpreta los flags y rechaza acciones o modificadores incompatibles', () => {
  assert.deepEqual(parseFlags(['--proyecto', 'Angular', '--serena', '--gitnexus', '--plan', '--yes']), {
    accion: 'proyecto', tipo: 'Angular', serena: true, gitnexus: true, plan: true, yes: true,
  });
  assert.equal(parseFlags(['--pc', '--plan']).accion, 'pc');
  assert.equal(parseFlags(['--estado']).accion, 'estado');
  assert.equal(parseFlags(['--help']).accion, 'help');
  for (const args of [
    ['--proyecto'], ['--proyecto', 'Otro'], ['--pc', '--estado'],
    ['--pc', '--serena'], ['--estado', '--yes'], ['--foo'], ['--yes'],
  ]) {
    assert.throws(() => parseFlags(args));
  }
});

test('el menú de proyecto muestra el plan, pide confirmación y aplica con argumentos separados', async () => {
  const e = entorno({ respuestas: ['1', 'AspNet', 'sí', 'sí', 'sí'] });
  assert.equal(await e.ejecutar([]), 0);
  const args = [...powershell, script('por-proyecto/setup-proyecto.ps1'),
    '-Tipo', 'AspNet', '-RutaProyecto', cwd, '-Serena', '-GitNexus'];
  assert.deepEqual(e.llamadas, [
    ['powershell.exe', [...args, '-WhatIf'], { cwd, shell: false, stdio: 'inherit' }],
    ['powershell.exe', args, { cwd, shell: false, stdio: 'inherit' }],
  ]);
  assert.deepEqual(e.pasos.slice(-3).map((paso) => paso.split(' ')[0]), ['spawn', '¿Aplicar', 'spawn']);
});

test('las respuestas vacías dejan Serena y GitNexus desactivados y cancelan la aplicación', async () => {
  const e = entorno({ respuestas: ['1', 'Angular', '', '', ''] });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 1);
  assert.deepEqual(e.llamadas[0][1].slice(5), ['-Tipo', 'Angular', '-RutaProyecto', cwd, '-WhatIf']);
});

test('el menú de PC avisa del requisito de administrador e imprime los comandos de Claude Code', async () => {
  const e = entorno({ respuestas: ['2', 'no'] });
  assert.equal(await e.ejecutar([]), 0);
  assert.deepEqual(e.llamadas[0][1], [...powershell, script('global/install-rtk.ps1'), '-WhatIf']);
  assert.equal(e.llamadas.length, 1);
  for (const texto of ['administrador', '/plugin marketplace add openai/codex-plugin-cc',
    '/plugin install codex@openai-codex', '/codex:setup', '/codex:setup --disable-review-gate']) {
    assert.ok(e.salida.join('\n').includes(texto));
  }
});

test('la opción 4 sale sin lanzar procesos', async () => {
  const e = entorno({ respuestas: ['4'] });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 0);
});

test('la opción 3 consulta el estado y muestra los archivos de la carpeta actual', async () => {
  const e = entorno({ respuestas: ['3'] });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 1);
  assert.deepEqual(e.llamadas[0][1].slice(0, 3), ['-NoProfile', '-NonInteractive', '-Command']);
  assert.ok(e.salida.includes('AGENTS.md: ausente'));
});

test('sin TTY solo se admiten plan, estado o ayuda sin --yes', async () => {
  for (const args of [[], ['--proyecto', 'Angular'], ['--pc']]) {
    const e = entorno({ tty: false });
    assert.notEqual(await e.ejecutar(args), 0);
    assert.deepEqual(e.pasos, []);
  }
  for (const args of [['--plan', '--pc'], ['--plan', '--proyecto', 'Angular']]) {
    const e = entorno({ tty: false });
    assert.equal(await e.ejecutar(args), 0);
    assert.deepEqual(e.pasos, ['spawn']);
    assert.equal(e.llamadas[0][1].at(-1), '-WhatIf');
  }
  const e = entorno({ tty: false });
  assert.equal(await e.ejecutar(['--help']), 0);
  assert.deepEqual(e.pasos, []);
  assert.equal(await e.ejecutar(['--estado']), 0);
  assert.ok(e.llamadas.every(([, args]) => !args.includes('-File')));
});

test('--yes omite la confirmación y conserva el plan, incluso sin TTY', async () => {
  for (const args of [['--pc'], ['--proyecto', 'Angular']]) {
    const e = entorno({ tty: false });
    assert.equal(await e.ejecutar([...args, '--yes']), 0);
    assert.deepEqual(e.pasos, ['spawn', 'spawn']);
    assert.deepEqual(e.llamadas[0][1], [...e.llamadas[1][1], '-WhatIf']);
  }
});

test('un plan fallido impide aplicar aunque se indique --yes', async () => {
  const e = entorno({ resultados: [{ status: 7 }] });
  assert.equal(await e.ejecutar(['--pc', '--yes']), 7);
  assert.equal(e.llamadas.length, 1);
});

test('--plan tiene prioridad sobre --yes y un fallo al aplicar conserva el código de salida', async () => {
  const plan = entorno({ tty: false });
  assert.equal(await plan.ejecutar(['--pc', '--plan', '--yes']), 0);
  assert.equal(plan.llamadas.length, 1);

  const aplicacion = entorno({ tty: false, resultados: [{ status: 0 }, { status: 6 }] });
  assert.equal(await aplicacion.ejecutar(['--pc', '--yes']), 6);
  assert.equal(aplicacion.llamadas.length, 2);
});
