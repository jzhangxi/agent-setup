import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { main, parseFlags } from '../lib/cli.mjs';

const cwd = resolve('proyecto con espacios & signos');
const powershell = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File'];
const script = (path) => fileURLToPath(new URL('../windows/' + path, import.meta.url));

function entorno({ tty = true, respuestas = [], resultados = [], ...inyecciones } = {}) {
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
    ...inyecciones,
  };
  return { llamadas, salida, pasos, ejecutar: (args) => main(args, opciones) };
}

test('interpreta los flags y rechaza acciones o modificadores incompatibles', () => {
  assert.deepEqual(parseFlags(['--proyecto', 'Angular', '--serena', '--gitnexus', '--plan', '--yes']), {
    accion: 'proyecto', tipo: 'Angular', serena: true, gitnexus: true, plan: true, yes: true,
  });
  assert.equal(parseFlags(['--validar-claude']).accion, 'validar-claude');
  assert.equal(parseFlags(['--validar-codex', '--home', cwd]).home, cwd);
  assert.equal(parseFlags(['--estado']).accion, 'estado');
  assert.equal(parseFlags(['--help']).accion, 'help');
  for (const args of [
    ['--proyecto'], ['--proyecto', 'Otro'], ['--validar-claude', '--validar-codex'],
    ['--validar-claude', '--plan'], ['--validar-codex', '--yes'], ['--estado', '--home', cwd],
    ['--validar-claude', '--home'], ['--validar-codex', '--home='],
    ['--pc'], ['--estado', '--yes'], ['--foo'], ['--yes'],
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

test('la opción 5 sale sin lanzar procesos', async () => {
  const e = entorno({ respuestas: ['5'] });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 0);
});

test('la opción 4 consulta el estado y muestra los archivos de la carpeta actual', async () => {
  const e = entorno({ respuestas: ['4'] });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 1);
  assert.deepEqual(e.llamadas[0][1].slice(0, 3), ['-NoProfile', '-NonInteractive', '-Command']);
  assert.ok(e.salida.includes('AGENTS.md: ausente'));
});

test('sin TTY solo se admiten plan, estado o ayuda sin --yes', async () => {
  for (const args of [[], ['--proyecto', 'Angular']]) {
    const e = entorno({ tty: false });
    assert.notEqual(await e.ejecutar(args), 0);
    assert.deepEqual(e.pasos, []);
  }
  const plan = entorno({ tty: false });
  assert.equal(await plan.ejecutar(['--plan', '--proyecto', 'Angular']), 0);
  assert.deepEqual(plan.pasos, ['spawn']);
  assert.equal(plan.llamadas[0][1].at(-1), '-WhatIf');
  const e = entorno({ tty: false });
  assert.equal(await e.ejecutar(['--help']), 0);
  assert.deepEqual(e.pasos, []);
  assert.equal(await e.ejecutar(['--estado']), 0);
  assert.ok(e.llamadas.every(([, args]) => !args.includes('-File')));
});

test('--yes omite la confirmación y conserva el plan, incluso sin TTY', async () => {
  const e = entorno({ tty: false });
  assert.equal(await e.ejecutar(['--proyecto', 'Angular', '--yes']), 0);
  assert.deepEqual(e.pasos, ['spawn', 'spawn']);
  assert.deepEqual(e.llamadas[0][1], [...e.llamadas[1][1], '-WhatIf']);
});

test('un plan fallido impide aplicar aunque se indique --yes', async () => {
  const e = entorno({ resultados: [{ status: 7 }] });
  assert.equal(await e.ejecutar(['--proyecto', 'Angular', '--yes']), 7);
  assert.equal(e.llamadas.length, 1);
});

test('--plan tiene prioridad sobre --yes y un fallo al aplicar conserva el código de salida', async () => {
  const plan = entorno({ tty: false });
  assert.equal(await plan.ejecutar(['--proyecto', 'Angular', '--plan', '--yes']), 0);
  assert.equal(plan.llamadas.length, 1);

  const aplicacion = entorno({ tty: false, resultados: [{ status: 0 }, { status: 6 }] });
  assert.equal(await aplicacion.ejecutar(['--proyecto', 'Angular', '--yes']), 6);
  assert.equal(aplicacion.llamadas.length, 2);
});

const home = resolve(cwd, 'home falso');
const secreto = 'TOKEN_PRIVADO_NO_IMPRIMIR';
const global = readFileSync(new URL('../AGENTS.global.md', import.meta.url), 'utf8');
const instrucciones = `# Personal\n${secreto}\n\n${global.trim().replace(/ /g, '  ').replace(/\r?\n/g, '\r\n')}`;
const hooks = (command) => [{ matcher: 'Bash', hooks: [{ type: 'command', command }] }];
const rtk = hooks('"C:/Program Files/RTK/rtk.exe" hook claude');
const pluginsDotnet = ['dotnet', 'dotnet-aspnetcore', 'dotnet-data', 'dotnet-test', 'dotnet-diag', 'dotnet-nuget']
  .map((nombre) => `${nombre}@dotnet-agent-skills`);
const superpowersClaude = 'superpowers@claude-plugins-official';
const superpowersCodex = 'superpowers@openai-curated';
const pluginsClaude = ['caveman@caveman', 'context7@context7-marketplace', superpowersClaude, ...pluginsDotnet];
const settings = {
  secret: secreto,
  hooks: { PreToolUse: rtk },
  enabledPlugins: Object.fromEntries(pluginsClaude.map((id) => [id, true])),
};
const config = `[plugins."context7@context7-marketplace"]
enabled = true
[mcp_servers.otro.env]
API_KEY = "${secreto}"`;
const configSuperpowers = `[plugins."${superpowersCodex}"]\nenabled = true`;
const configDotnet = pluginsDotnet.map((id) => `[plugins."${id}"]\nenabled = true`).join('\n');
const archivos = {
  '.claude/CLAUDE.md': instrucciones,
  '.claude/settings.json': JSON.stringify(settings),
  '.claude/plugins/installed_plugins.json': JSON.stringify({
    plugins: Object.fromEntries(pluginsClaude.map((id) => [id, [{
      scope: 'user', installPath: resolve(home, '.claude/plugins/cache', id),
    }]])),
  }),
  ...Object.fromEntries(pluginsClaude.map((id) => [`.claude/plugins/cache/${id}`, ''])),
  ...Object.fromEntries(['find-skills', 'grill-me', 'grilling']
    .map((skill) => [`.claude/skills/${skill}/SKILL.md`, secreto])),
  '.codex/AGENTS.md': instrucciones,
  '.codex/auth.json': secreto,
  '.codex/hooks.json': JSON.stringify({ hooks: {
    PreToolUse: hooks('rtk.exe hook codex'),
    SessionStart: hooks('node "C:/fake/caveman/codex-sessionstart.js"'),
  } }),
  '.codex/config.toml': [config, configSuperpowers, configDotnet].join('\n'),
  '.codex/plugins/cache/context7-marketplace/context7/1.0.2/.mcp.json': JSON.stringify({
    mcpServers: { context7: { url: 'https://mcp.context7.com/mcp', secret: secreto } },
  }),
  ...Object.fromEntries(['caveman', 'find-skills', 'grill-me', 'grilling']
    .map((skill) => [`.agents/skills/${skill}/SKILL.md`, secreto])),
};
const versiones = {
  git: 'git version 2.50.0.windows.1',
  node: 'v22.20.0',
  rtk: 'rtk 0.37.2',
};

function validacion({ files = archivos, versions = versiones, comandosAusentes = [], ...opciones } = {}) {
  const rutas = new Map(Object.entries(files).map(([nombre, contenido]) => [resolve(home, nombre), contenido]));
  const procesos = [];
  const lecturas = [];
  return {
    procesos,
    lecturas,
    ...entorno({
      tty: false,
      home,
      ...opciones,
      fs: Object.freeze({
        existsSync: (ruta) => rutas.has(ruta),
        statSync: (ruta) => rutas.has(ruta) ? { isFile: () => true } : undefined,
        readFileSync(ruta) {
          if (ruta instanceof URL) return readFileSync(ruta, 'utf8');
          lecturas.push(ruta);
          assert.ok(ruta.startsWith(home));
          if (!rutas.has(ruta)) throw new Error(secreto);
          return rutas.get(ruta);
        },
        readdirSync(ruta) {
          assert.equal(ruta, resolve(home, '.codex/plugins/cache/context7-marketplace/context7'));
          return ['1.0.2'];
        },
      }),
      spawn(exe, args, opts) {
        procesos.push([exe, args, opts]);
        const comando = args.at(-1);
        const consulta = comando.match(/^if \(Get-Command '(\S+)' -CommandType Application -ErrorAction SilentlyContinue\) \{ exit 0 \}; exit 1$/);
        if (consulta) return { status: comandosAusentes.includes(consulta[1]) ? 1 : 0, stdout: secreto, stderr: secreto };
        const key = comando.match(/^& '(\S+)\.exe' '--version'/)?.[1];
        const stdout = versions[key];
        return { status: stdout ? 0 : 1, stdout: stdout ? `${stdout}\n${secreto}` : secreto, stderr: secreto };
      },
    }),
  };
}

for (const [agente, opcion, probes] of [
  ['Claude', '2', ['git', 'node', '?npx.cmd', '?claude', 'rtk']],
  ['Codex', '3', ['git', 'node', '?npx.cmd', '?codex', 'rtk']],
]) {
  const flag = `--validar-${agente.toLowerCase()}`;

  test(`${agente} valida la configuración en solo lectura y oculta secretos`, async () => {
    const e = validacion();
    assert.equal(await e.ejecutar([flag, '--home', home]), 0);
    assert.equal(e.salida.length, agente === 'Claude' ? 19 : 20);
    assert.ok(e.salida.every((linea) => /^OK .+file:\/\//.test(linea)));
    for (const nombre of ['Git', 'Node.js', 'npx.cmd', 'grill-me', 'grilling', 'Superpowers', ...pluginsDotnet]) {
      assert.ok(e.salida.some((linea) => linea.startsWith(`OK ${nombre} `)), nombre);
    }
    if (agente === 'Codex') {
      assert.match(e.salida.find((linea) => linea.startsWith('OK Sesión de Codex ')),
        /credenciales presentes \(validez no comprobada: codex login status escribe en disco\)/);
      assert.ok(!e.lecturas.includes(resolve(home, '.codex/auth.json')));
    }
    assert.ok(!e.salida.join('\n').includes(secreto));
    assert.deepEqual(e.procesos.map(([, args]) => args.at(-1)),
      probes.map((probe) => probe.startsWith('?')
        ? `if (Get-Command '${probe.slice(1)}' -CommandType Application -ErrorAction SilentlyContinue) { exit 0 }; exit 1`
        : `& '${probe}.exe' '--version'; exit $LASTEXITCODE`));
    assert.ok(e.procesos.every(([exe, , opts]) => exe === 'powershell.exe' &&
      opts.shell === false && opts.stdio.join(',') === 'ignore,pipe,pipe'));
  });

  test(`${agente} informa faltas y oculta errores de configuración y procesos`, async () => {
    const e = validacion({
      versions: { ...versiones, node: 'v22.19.9', rtk: 'rtk 0.37.1' },
      comandosAusentes: ['codex', 'npx.cmd', 'claude'],
      files: { ...archivos, '.claude/settings.json': `{${secreto}`, '.codex/hooks.json': `{${secreto}`,
        '.codex/config.toml': config.replace('enabled = true', 'enabled = false') },
    });
    assert.equal(await e.ejecutar([flag, '--home', home]), 1);
    const especificos = agente === 'Claude' ? ['Claude Code CLI', 'RTK', 'Context7'] : ['Codex CLI', 'Context7 MCP'];
    for (const nombre of ['Node.js', 'npx.cmd', 'Superpowers', 'Hook RTK', 'Caveman', ...especificos]) {
      assert.ok(e.salida.some((linea) => linea.startsWith(`FALTA ${nombre} `)), nombre);
    }
    assert.ok(!e.salida.join('\n').includes(secreto));
  });

  test(`la opción ${opcion} valida ${agente} con un home sin .claude`, async () => {
    const e = validacion({
      tty: true, respuestas: [opcion],
      files: Object.fromEntries(Object.entries(archivos).filter(([ruta]) => !ruta.startsWith('.claude/'))),
    });
    assert.equal(await e.ejecutar([]), agente === 'Claude' ? 1 : 0);
    assert.match(e.salida[0], /2\) Validar Claude Code\n3\) Validar Codex\n4\) Comprobar estado\n5\) Salir/);
    assert.deepEqual(e.pasos, ['Elige una opción [1-5]: ']);
    assert.equal(e.salida.some((linea) => linea.startsWith('FALTA Instrucciones globales ')), agente === 'Claude');
  });
}

test('Codex avisa si faltan las credenciales sin leerlas ni cambiar el código de salida', async () => {
  const files = { ...archivos };
  delete files['.codex/auth.json'];
  const e = validacion({ files });
  assert.equal(await e.ejecutar(['--validar-codex']), 0);
  assert.match(e.salida.find((linea) => linea.startsWith('AVISO Sesión de Codex ')), /inicia sesión con codex login/);
  assert.ok(!e.lecturas.includes(resolve(home, '.codex/auth.json')));
});

test('Claude avisa de plugins .NET opcionales sin cambiar el código de salida', async () => {
  const e = validacion({ files: {
    ...archivos, '.claude/settings.json': JSON.stringify({
      ...settings, enabledPlugins: { ...settings.enabledPlugins, [pluginsDotnet[0]]: false },
    }),
  } });
  assert.equal(await e.ejecutar(['--validar-claude']), 0);
  assert.equal(e.salida.filter((linea) => linea.startsWith('AVISO ')).length, 1);
  assert.match(e.salida.find((linea) => linea.startsWith('AVISO ')), /dotnet@dotnet-agent-skills/);
});

test('Codex avisa de plugins .NET ausentes o deshabilitados y remite a la app', async () => {
  const [ausente, deshabilitado] = pluginsDotnet;
  const toml = [
    config, configSuperpowers,
    `[plugins.'${deshabilitado}'] # plugin\nenabled = false`,
    ...pluginsDotnet.slice(2).map((id) => `[plugins."${id}"]\nenabled = true`),
  ].join('\n');
  const e = validacion({ files: { ...archivos, '.codex/config.toml': toml } });
  assert.equal(await e.ejecutar(['--validar-codex']), 0);
  const avisos = e.salida.filter((linea) => linea.startsWith('AVISO '));
  assert.equal(avisos.length, 2);
  for (const id of [ausente, deshabilitado]) {
    assert.match(avisos.find((linea) => linea.startsWith(`AVISO ${id} `)), /comprueba en la app/i);
  }
});

test('Codex exige que Superpowers esté habilitado en su propia tabla', async () => {
  for (const entrada of [
    configSuperpowers.replace('true', 'false'),
    `# [plugins."${superpowersCodex}"]\nenabled = true`,
    `[plugins."${superpowersCodex}".mcp_servers.otro]\nenabled = true`,
  ]) {
    const toml = [config, configDotnet, entrada].join('\n');
    const e = validacion({ files: { ...archivos, '.codex/config.toml': toml } });
    assert.equal(await e.ejecutar(['--validar-codex']), 1);
    assert.ok(e.salida.some((linea) => linea.startsWith('FALTA Superpowers ')));
  }
});

test('Codex distingue un MCP directo habilitado de una entrada comentada o deshabilitada', async () => {
  for (const [toml, codigo] of [
    [`[mcp_servers."context7"] # servidor\nurl = "https://mcp.context7.com/mcp" # comentario`, 0],
    [`# [mcp_servers.context7]\nurl = "https://mcp.context7.com/mcp"`, 1],
    [`[mcp_servers.context7]\nurl = "https://mcp.context7.com/mcp"\nenabled = false`, 1],
    [`[otro]\ntexto = """\n[mcp_servers.context7]\nurl = 'https://mcp.context7.com/mcp'\n"""`, 1],
  ]) {
    const e = validacion({ files: { ...archivos, '.codex/config.toml': [configSuperpowers, toml].join('\n') } });
    assert.equal(await e.ejecutar(['--validar-codex']), codigo);
  }
});
