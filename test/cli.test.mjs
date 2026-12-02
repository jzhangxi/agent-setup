import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { main, parseFlags } from '../lib/cli.mjs';

const cwd = resolve('proyecto con espacios & signos');
const powershell = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File'];
const script = (path) => fileURLToPath(new URL('../windows/' + path, import.meta.url));

function comprobacion(salida, estado, nombre) {
  const lineas = salida.join('\n').split('\n');
  const prefijo = `[${estado}] `.padEnd(8);
  const indice = lineas.findIndex((linea) => linea.startsWith(prefijo + nombre + ' '));
  if (indice !== -1) return lineas.slice(indice, indice + 2).join('\n');
}

function entorno({ tty = true, respuestas = [], resultados = [], env = { TERM: 'xterm' }, ...inyecciones } = {}) {
  const llamadas = [];
  const salida = [];
  const pasos = [];
  const opciones = {
    cwd,
    tty,
    env,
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
    ['--help', '--ascii'], ['--proyecto', 'Angular', '--json'],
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
  const e = entorno({ respuestas: ['4'], env: { TERM: 'dumb' },
    resultados: [{ status: 0, stdout: 'node: 24.15.0\ngit-root: no' }],
    fs: { existsSync: () => false },
  });
  assert.equal(await e.ejecutar([]), 0);
  assert.equal(e.llamadas.length, 1);
  assert.deepEqual(e.llamadas[0][1].slice(0, 3), ['-NoProfile', '-NonInteractive', '-Command']);
  assert.match(comprobacion(e.salida, 'OK', 'node'), /24\.15\.0/);
  assert.match(comprobacion(e.salida, 'AVISO', 'AGENTS.md'), /ausente/);
});

test('--estado comparte el formato JSON y conserva el código de PowerShell', async () => {
  const e = entorno({
    tty: false,
    fs: { existsSync: (ruta) => ruta === resolve(cwd, 'AGENTS.md') },
    resultados: [{ status: 7, stdout: `git: 2.50.0\nclaude: ${secreto}\ngit-root: no`, stderr: secreto }],
  });
  assert.equal(await e.ejecutar(['--estado', '--json']), 7);
  const informe = JSON.parse(e.salida.join('\n'));
  assert.equal(informe.carpeta, cwd);
  assert.equal(informe.codigoSalida, 7);
  assert.ok(informe.comprobaciones.some(({ nombre, estado }) => nombre === 'AGENTS.md' && estado === 'OK'));
  assert.ok(!e.salida.join('\n').includes(secreto));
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

const home = resolve(tmpdir(), 'home falso agent-setup');
const secreto = 'TOKEN_PRIVADO_NO_IMPRIMIR';
const global = readFileSync(new URL('../AGENTS.global.md', import.meta.url), 'utf8');
const instrucciones = `# Personal\n${secreto}\n\n${global.trim().replace(/ /g, '  ').replace(/\r?\n/g, '\r\n')}`;
const hooks = (command) => [{ matcher: 'Bash', hooks: [{ type: 'command', command }] }];
const rtk = hooks('"C:/Program Files/RTK/rtk.exe" hook claude');
const pluginsDotnet = ['dotnet', 'dotnet-aspnetcore', 'dotnet-data', 'dotnet-test', 'dotnet-diag', 'dotnet-nuget']
  .map((nombre) => `${nombre}@dotnet-agent-skills`);
const superpowersClaude = 'superpowers@claude-plugins-official';
const superpowersCache = '.codex/plugins/cache/otro-marketplace/superpowers';
const contextModeCache = '.codex/plugins/cache/context-mode';
const contextModeClaude = 'context-mode@context-mode';
const pluginsClaude = ['caveman@caveman', 'context7@context7-marketplace', superpowersClaude, contextModeClaude, ...pluginsDotnet];
const settings = {
  secret: secreto,
  hooks: { PreToolUse: rtk },
  enabledPlugins: Object.fromEntries(pluginsClaude.map((id) => [id, true])),
};
const config = `[plugins."context7@context7-marketplace"]
enabled = true
[mcp_servers.otro.env]
API_KEY = "${secreto}"`;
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
  '.codex/config.toml': [config, configDotnet].join('\n'),
  [`${superpowersCache}/1.0.0/skills/skill/SKILL.md`]: secreto,
  [contextModeCache]: null,
  '.codex/plugins/cache/context7-marketplace/context7/1.0.2/.mcp.json': JSON.stringify({
    mcpServers: { context7: { url: 'https://mcp.context7.com/mcp', secret: secreto } },
  }),
  ...Object.fromEntries(['caveman', 'find-skills', 'grill-me', 'grilling']
    .map((skill) => [`.agents/skills/${skill}/SKILL.md`, secreto])),
};
const versiones = {
  'git.exe': 'git version 2.50.0.windows.1',
  'node.exe': 'v24.15.0',
  'npx.cmd': '11.6.1',
  'npm.cmd': '11.6.1',
  'rtk.exe': 'rtk 0.37.2',
  claude: '2.1.0 (Claude Code)',
  codex: 'codex-cli 0.100.0',
  'context-mode': 'context-mode 2.2.4',
  ccusage: 'ccusage 18.0.0',
};

function validacion({ files = archivos, versions = versiones, ...opciones } = {}) {
  const rutas = new Map(Object.entries(files).map(([nombre, contenido]) => [resolve(home, nombre), contenido]));
  const directorios = new Set();
  for (const [ruta, contenido] of rutas) {
    for (let dir = contenido === null ? ruta : dirname(ruta); dir !== home; dir = dirname(dir)) {
      directorios.add(dir);
    }
  }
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
        existsSync: (ruta) => rutas.has(ruta) || directorios.has(ruta),
        statSync: (ruta) => rutas.has(ruta) || directorios.has(ruta)
          ? { isFile: () => !directorios.has(ruta), isDirectory: () => directorios.has(ruta) } : undefined,
        readFileSync(ruta) {
          if (ruta instanceof URL) return readFileSync(ruta, 'utf8');
          lecturas.push(ruta);
          assert.ok(ruta.startsWith(home));
          if (!rutas.has(ruta)) throw new Error(secreto);
          return rutas.get(ruta);
        },
        readdirSync(ruta, { withFileTypes = false } = {}) {
          if (!directorios.has(ruta)) throw new Error(secreto);
          return [...new Set([...directorios, ...rutas.keys()])]
            .filter((entrada) => dirname(entrada) === ruta)
            .map((entrada) => {
              const name = entrada.slice(ruta.length + 1);
              return withFileTypes ? { name, isDirectory: () => directorios.has(entrada),
                isFile: () => !directorios.has(entrada) } : name;
            });
        },
      }),
      spawn(exe, args, opts) {
        procesos.push([exe, args, opts]);
        const comando = args.at(-1);
        const key = comando.match(/Get-Command '(\S+)' -CommandType Application/)?.[1];
        const stdout = versions[key];
        return { status: stdout ? 0 : 1, stdout: stdout ? `${stdout}\n${secreto}` : secreto, stderr: secreto };
      },
    }),
  };
}

for (const [agente, opcion, cli, probe] of [
  ['Claude', '2', 'Claude Code CLI', 'claude'],
  ['Codex', '3', 'Codex CLI', 'codex'],
]) {
  const flag = `--validar-${agente.toLowerCase()}`;

  test(`${agente} valida la configuración en solo lectura y oculta secretos`, async () => {
    const e = validacion();
    assert.equal(await e.ejecutar([flag, '--home', home]), 0);
    assert.doesNotMatch(e.salida.join('\n'), /file:\/\//);
    for (const nombre of ['Git', 'Node.js', 'npx.cmd', 'grill-me', 'grilling', 'Superpowers', ...pluginsDotnet]) {
      assert.ok(comprobacion(e.salida, 'OK', nombre), nombre);
    }
    for (const [nombre, version] of [['npx.cmd', '11.6.1'], ['npm.cmd', '11.6.1'],
      [cli, agente === 'Claude' ? '2.1.0' : '0.100.0'], ['ccusage', '18.0.0'], ['Context Mode CLI', '2.2.4']]) {
      assert.ok(comprobacion(e.salida, 'OK', nombre)?.split('\n')[0].endsWith(version), nombre);
    }
    assert.ok(comprobacion(e.salida, 'OK', 'Context Mode plugin'));
    assert.ok(comprobacion(e.salida, 'OK', 'Node.js para Context Mode'));
    assert.match(comprobacion(e.salida, 'AVISO', 'CLI de skills'), /npx\.cmd skills@latest list/);
    if (agente === 'Codex') {
      assert.match(comprobacion(e.salida, 'AVISO', 'Hooks de Context Mode'), /ejecuta context-mode doctor/);
      assert.match(comprobacion(e.salida, 'AVISO', 'Codex Desktop'), /Comprueba que la app esté instalada/);
      assert.match(comprobacion(e.salida, 'OK', 'Sesión de Codex'), /Credenciales presentes \(sin validar\)/);
      assert.ok(!e.lecturas.includes(resolve(home, '.codex/auth.json')));
    }
    assert.ok(!e.salida.join('\n').includes(secreto));
    const comandos = e.procesos.map(([, args]) => args.at(-1));
    assert.deepEqual(comandos.map((comando) => comando.match(/Get-Command '(\S+)' -CommandType Application/)?.[1]).sort(),
      ['git.exe', 'node.exe', 'npx.cmd', 'npm.cmd', 'ccusage', 'context-mode', probe, 'rtk.exe'].sort());
    assert.ok(comandos.every((comando) => comando.endsWith("& $comando.Source '--version'; exit $LASTEXITCODE")));
    assert.ok(e.procesos.every(([exe, , opts]) => exe === 'powershell.exe' &&
      opts.shell === false && opts.stdio.join(',') === 'ignore,pipe,pipe'));
  });

  test(`${agente} informa faltas y oculta errores de configuración y procesos`, async () => {
    const e = validacion({
      versions: { ...versiones, 'node.exe': 'v22.19.9', 'rtk.exe': 'rtk 0.37.1',
        'npx.cmd': undefined, 'npm.cmd': secreto, [probe]: undefined },
      files: { ...Object.fromEntries(Object.entries(archivos).filter(([ruta]) => !ruta.startsWith(superpowersCache))),
        '.claude/settings.json': `{${secreto}`, '.codex/hooks.json': `{${secreto}`,
        '.codex/config.toml': config.replace('enabled = true', 'enabled = false') },
    });
    assert.equal(await e.ejecutar([flag, '--home', home]), 1);
    const contexto = agente === 'Claude' ? 'Context7' : 'Context7 MCP';
    for (const nombre of ['Node.js', 'npx.cmd', 'npm.cmd', 'Superpowers', 'RTK', 'Hook RTK', 'Caveman', cli, contexto]) {
      assert.ok(comprobacion(e.salida, 'FALTA', nombre), nombre);
    }
    assert.ok(!e.salida.join('\n').includes(secreto));
  });

  test(`${agente} avisa si faltan Context Mode y ccusage o si Node es insuficiente para Context Mode`, async () => {
    const files = { ...archivos, '.claude/settings.json': JSON.stringify({
      ...settings, enabledPlugins: { ...settings.enabledPlugins, [contextModeClaude]: false },
    }) };
    delete files[contextModeCache];
    const e = validacion({ files, versions: {
      ...versiones, 'node.exe': 'v24.14.9', 'context-mode': undefined, ccusage: undefined,
    } });
    assert.equal(await e.ejecutar([flag]), 0);
    for (const nombre of ['Context Mode CLI', 'Context Mode plugin', 'ccusage', 'Node.js para Context Mode']) {
      assert.ok(comprobacion(e.salida, 'AVISO', nombre), nombre);
    }
  });

  test(`${agente} rechaza versiones preliminares para los mínimos de Node y RTK`, async () => {
    const e = validacion({ versions: { ...versiones, 'node.exe': 'v22.20.0-rc.1', 'rtk.exe': 'rtk 0.37.2-beta' } });
    assert.equal(await e.ejecutar([flag]), 1);
    for (const nombre of ['Node.js', 'RTK']) {
      assert.ok(comprobacion(e.salida, 'FALTA', nombre), nombre);
    }
  });

  test(`la opción ${opcion} valida ${agente} con un home sin .claude`, async () => {
    const e = validacion({
      tty: true, respuestas: [opcion], env: { TERM: 'dumb' },
      files: Object.fromEntries(Object.entries(archivos).filter(([ruta]) => !ruta.startsWith('.claude/'))),
    });
    assert.equal(await e.ejecutar([]), agente === 'Claude' ? 1 : 0);
    assert.match(e.salida[0], /^Agent Setup\n\n1\) .+\n2\) Validar Claude Code .+\n3\) Validar Codex .+\n4\) Comprobar estado .+\n5\) Salir/m);
    assert.deepEqual(e.pasos, ['Elige una opción [1-5]: ']);
    assert.equal(Boolean(comprobacion(e.salida, 'FALTA', 'Instrucciones globales')), agente === 'Claude');
  });
}

test('Codex avisa si faltan las credenciales sin leerlas ni cambiar el código de salida', async () => {
  const files = { ...archivos };
  delete files['.codex/auth.json'];
  const e = validacion({ files });
  assert.equal(await e.ejecutar(['--validar-codex']), 0);
  assert.match(comprobacion(e.salida, 'AVISO', 'Sesión de Codex'), /Inicia sesión con codex login/);
  assert.ok(!e.lecturas.includes(resolve(home, '.codex/auth.json')));
});

test('Claude avisa de plugins .NET opcionales sin cambiar el código de salida', async () => {
  const e = validacion({ files: {
    ...archivos, '.claude/settings.json': JSON.stringify({
      ...settings, enabledPlugins: { ...settings.enabledPlugins, [pluginsDotnet[0]]: false },
    }),
  } });
  assert.equal(await e.ejecutar(['--validar-claude']), 0);
  assert.ok(comprobacion(e.salida, 'AVISO', pluginsDotnet[0]));
});

test('Codex avisa de plugins .NET ausentes o deshabilitados y remite a la app', async () => {
  const [ausente, deshabilitado] = pluginsDotnet;
  const toml = [
    config,
    `[plugins.'${deshabilitado}'] # plugin\nenabled = false`,
    ...pluginsDotnet.slice(2).map((id) => `[plugins."${id}"]\nenabled = true`),
  ].join('\n');
  const e = validacion({ files: { ...archivos, '.codex/config.toml': toml } });
  assert.equal(await e.ejecutar(['--validar-codex']), 0);
  assert.equal(pluginsDotnet.filter((id) => comprobacion(e.salida, 'AVISO', id)).length, 2);
  for (const id of [ausente, deshabilitado]) {
    assert.match(comprobacion(e.salida, 'AVISO', id), /comprueba en la app/i);
  }
});

test('Codex exige archivos en la caché de Superpowers aunque figure habilitado en TOML', async () => {
  const files = Object.fromEntries(Object.entries(archivos).filter(([ruta]) => !ruta.startsWith(superpowersCache)));
  files['.codex/config.toml'] += '\n[plugins."superpowers@otro-marketplace"]\nenabled = true';
  for (const cacheVacia of [{}, { [`${superpowersCache}/1.0.0/skills`]: null }]) {
    const e = validacion({ files: { ...files, ...cacheVacia } });
    assert.equal(await e.ejecutar(['--validar-codex']), 1);
    assert.ok(comprobacion(e.salida, 'FALTA', 'Superpowers'));
  }
});

test('Codex distingue un MCP directo habilitado de una entrada comentada o deshabilitada', async () => {
  for (const [toml, codigo] of [
    [`[mcp_servers."context7"] # servidor\nurl = "https://mcp.context7.com/mcp" # comentario`, 0],
    [`# [mcp_servers.context7]\nurl = "https://mcp.context7.com/mcp"`, 1],
    [`[mcp_servers.context7]\nurl = "https://mcp.context7.com/mcp"\nenabled = false`, 1],
    [`[otro]\ntexto = """\n[mcp_servers.context7]\nurl = 'https://mcp.context7.com/mcp'\n"""`, 1],
  ]) {
    const e = validacion({ files: { ...archivos, '.codex/config.toml': toml } });
    assert.equal(await e.ejecutar(['--validar-codex']), codigo);
  }
});

test('el informe alinea los detalles y deja las guías debajo de los avisos', async () => {
  const e = validacion();
  assert.equal(await e.ejecutar(['--validar-claude']), 0);
  const salida = e.salida.join('\n');
  assert.ok(salida.includes(`Validación de Claude Code\nCarpeta: ${cwd}\nHome: ${home}`));
  assert.match(salida, /^Requisitos comunes\n\[OK\] +Git +2\.50\.0\n\[OK\] +Node\.js +24\.15\.0$/m);
  assert.match(salida, /^\[AVISO\] CLI de skills +[^\n]+\n {8}-> Comprueba con npx\.cmd skills@latest list \(windows\/global\/general\.md#comprobar-las-skills-instaladas\)$/m);
  assert.match(salida, /^24 correctas, 1 avisos, 0 faltas\n\nQué hacer\n1\. CLI de skills - Comprueba con npx\.cmd skills@latest list$/m);
  assert.doesNotMatch(salida, /\x1b|file:\/\/|✔|⚠|✘|→/);
});

test('la consola compatible usa símbolos y color, con controles independientes', async () => {
  for (const [env, flags, simbolo, color] of [
    [{ WT_SESSION: 'terminal' }, [], /✔ OK/, true],
    [{ WT_SESSION: 'terminal', NO_COLOR: '' }, [], /⚠ AVISO/, false],
    [{ WT_SESSION: 'terminal' }, ['--ascii'], /\[OK\]/, true],
  ]) {
    const e = validacion({ tty: true, env });
    assert.equal(await e.ejecutar(['--validar-codex', ...flags]), 0);
    const salida = e.salida.join('\n');
    assert.match(salida, simbolo);
    assert.equal(salida.includes('\x1b['), color);
    if (flags.includes('--ascii')) assert.doesNotMatch(salida, /✔|⚠|✘|→/);
    else assert.match(salida, /^ {8}→ /m);
  }
});

test('--json entrega datos sin color ni secretos y mantiene el código de salida', async () => {
  const e = validacion({ tty: true, env: { WT_SESSION: 'terminal' },
    versions: { ...versiones, codex: undefined } });
  assert.equal(await e.ejecutar(['--validar-codex', '--json']), 1);
  const salida = e.salida.join('\n');
  const informe = JSON.parse(salida);
  assert.equal(informe.home, home);
  assert.equal(informe.codigoSalida, 1);
  assert.equal(informe.resumen.faltas, 1);
  assert.deepEqual(informe.comprobaciones.find(({ nombre }) => nombre === 'Git'), {
    seccion: 'Requisitos comunes', nombre: 'Git', estado: 'OK', detalle: '2.50.0', ayuda: null, guia: null,
  });
  assert.deepEqual(informe.comprobaciones.find(({ nombre }) => nombre === 'Codex CLI'), {
    seccion: 'Codex', nombre: 'Codex CLI', estado: 'FALTA', detalle: 'Versión no detectada',
    ayuda: 'Consulta la instalación de Codex CLI', guia: 'windows/global/general.md#codex',
  });
  assert.doesNotMatch(salida, /\x1b|\\u001b|file:\/\//i);
  assert.ok(!salida.includes(secreto));
});
