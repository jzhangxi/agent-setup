import * as disco from 'node:fs';
import { join } from 'node:path';

const herramientas = ['node', 'npx', 'git', 'claude', 'codex', 'serena', 'gitnexus', 'rtk'];
const guiaGlobal = 'windows/global/';
const guiaProyecto = 'windows/por-proyecto/general/README.md';
const comunes = 'Requisitos comunes';
const ahorroContexto = 'Ahorro de contexto';
const skills = 'Skills';

// PowerShell permite consultar también los lanzadores .cmd de npm en Windows.
const consulta = String.raw`
$git = $null
foreach ($nombre in ${herramientas.map((nombre) => "'" + nombre + "'").join(', ')}) {
    $comando = Get-Command $nombre -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$comando) {
        Write-Output ("$($nombre): fuera de PATH")
        continue
    }
    if ($nombre -eq 'git' -and $comando.Extension -eq '.exe') { $git = $comando.Source }
    $version = $null
    if ($nombre -in 'node', 'git', 'rtk' -and $comando.Extension -eq '.exe') {
        $salida = & $comando.Source --version 2>$null
        if ($LASTEXITCODE -eq 0 -and ($salida -join [Environment]::NewLine) -match '(?m)^(?:git version |rtk |v)([0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6})(?=[.\s+-]|$)') {
            $version = $Matches[1]
        }
    }
    if ($version) { Write-Output ("$($nombre): $version") }
    else { Write-Output ("$($nombre): en PATH") }
}
$raiz = 'no'
if ($git) {
    $dentro, $prefijo = & $git rev-parse --is-inside-work-tree --show-prefix 2>$null
    if ($LASTEXITCODE -eq 0 -and $dentro -eq 'true' -and !$prefijo) { $raiz = 'yes' }
} else {
    $raiz = 'sin Git en PATH'
}
Write-Output ("git-root: $raiz")
`;

function comprobacion(seccion, nombre, estado, detalle, ayuda, guia) {
  return { seccion, nombre, estado, detalle, ayuda: estado === 'OK' ? null : ayuda, guia: estado === 'OK' ? null : guia };
}

export function imprimirInforme(informe, { print, json, ascii, tty, env, plataforma }) {
  const { titulo, carpeta, home, comprobaciones } = informe;
  const acciones = comprobaciones.filter(({ estado }) => estado !== 'OK');
  const faltas = acciones.filter(({ estado }) => estado === 'FALTA').length;
  const resumen = { correctas: comprobaciones.length - acciones.length, avisos: acciones.length - faltas, faltas };
  if (json) {
    print(JSON.stringify({ ...informe, resumen }, null, 2));
    return;
  }

  const terminal = tty && env.TERM !== 'dumb';
  const unicode = !ascii && terminal && (plataforma !== 'win32' || env.WT_SESSION || env.TERM_PROGRAM === 'vscode');
  const color = terminal && !('NO_COLOR' in env);
  const marcas = unicode ? { OK: '✔ OK', AVISO: '⚠ AVISO', FALTA: '✘ FALTA' }
    : { OK: '[OK]', AVISO: '[AVISO]', FALTA: '[FALTA]' };
  const colores = { OK: 32, AVISO: 33, FALTA: 31 };
  const flecha = unicode ? '→' : '->';

  print(titulo);
  print(`Carpeta: ${carpeta}`);
  if (home) print(`Home: ${home}`);

  for (const [seccion, filas] of Map.groupBy(comprobaciones, ({ seccion }) => seccion)) {
    print(`\n${seccion}`);
    const ancho = Math.max(...filas.map(({ nombre }) => nombre.length));
    for (const { nombre, estado, detalle, ayuda, guia } of filas) {
      const marca = marcas[estado];
      const etiqueta = color ? `\x1b[${colores[estado]}m${marca}\x1b[0m` : marca;
      print(etiqueta + ' '.repeat(8 - marca.length) + nombre.padEnd(ancho) + '  ' + detalle);
      if (ayuda) print(`        ${flecha} ${ayuda} (${guia})`);
    }
  }

  print(`\n${resumen.correctas} correctas, ${resumen.avisos} avisos, ${resumen.faltas} faltas`);
  if (acciones.length) {
    print('\nQué hacer');
    acciones.forEach(({ nombre, ayuda }, i) => print(`${i + 1}. ${nombre} - ${ayuda}`));
  }
}

export function estado({ cwd, spawn, fs = disco }) {
  const resultado = consultar(cwd, spawn, consulta);
  const comprobaciones = [];
  const mensajes = new Map((resultado?.stdout ?? '').split(/\r?\n/).map((linea) => linea.split(': ', 2)));
  const version = /^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$/;
  const guias = {
    claude: guiaGlobal + 'general.md#claude-code',
    codex: guiaGlobal + 'general.md#codex',
    rtk: guiaGlobal + 'ahorro-contexto.md#rtk',
    serena: 'windows/por-proyecto/general/exploracion-codigo/serena.md',
    gitnexus: 'windows/por-proyecto/general/exploracion-codigo/gitnexus.md',
  };
  for (const nombre of herramientas) {
    const valor = mensajes.get(nombre);
    const ok = valor === 'en PATH' || version.test(valor);
    comprobaciones.push(comprobacion('Herramientas en PATH', nombre, ok ? 'OK' : 'AVISO',
      ok || valor === 'fuera de PATH' ? valor : 'No comprobado',
      `Comprueba que ${nombre} esté en PATH`, guias[nombre] ?? guiaGlobal + 'general.md#requisitos-comunes'));
  }
  const raiz = mensajes.get('git-root');
  const esRaiz = raiz === 'yes';
  comprobaciones.push(comprobacion('Carpeta del proyecto', 'Raíz Git', esRaiz ? 'OK' : 'AVISO',
    esRaiz ? 'sí' : raiz === 'no' || raiz === 'sin Git en PATH' ? raiz : 'No comprobada',
    'Comprueba Git y ejecuta el comando desde la raíz del proyecto', guiaProyecto));
  for (const archivo of ['AGENTS.md', 'CLAUDE.md', '.agents', '.claude', '.serena', '.gitnexus']) {
    const presente = fs.existsSync(join(cwd, archivo));
    comprobaciones.push(comprobacion('Archivos del proyecto', archivo, presente ? 'OK' : 'AVISO',
      presente ? 'presente' : 'ausente', `Revisa si tu proyecto necesita ${archivo}`, guiaProyecto));
  }
  return { titulo: 'Estado de la carpeta', carpeta: cwd, codigoSalida: resultado?.status ?? 1, comprobaciones };
}

const instruccionesGlobales = new URL('../AGENTS.global.md', import.meta.url);
const context7 = 'context7@context7-marketplace';
const pluginsDotnet = ['dotnet', 'dotnet-aspnetcore', 'dotnet-data', 'dotnet-test', 'dotnet-diag', 'dotnet-nuget'];
const formatoVersion = '([0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6})';

function leer(operacion) {
  try {
    return operacion();
  } catch {
    // Los errores del sistema y del parser pueden incluir datos privados.
    return undefined;
  }
}

function consultar(cwd, spawn, comando, timeout) {
  return leer(() => spawn('powershell.exe', [
    '-NoProfile', '-NonInteractive', '-Command', comando,
  ], { cwd, shell: false, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout }));
}

function normalizar(texto) {
  return texto?.replace(/^\uFEFF/, '').replace(/\s+/g, ' ').trim();
}

function cumpleMinimo(version, minimo) {
  if (!version || version.preliminar) return false;
  const actual = version.numero.split('.').map(Number);
  const diferencia = actual.map((parte, i) => parte - minimo[i]).find((valor) => valor !== 0);
  return diferencia === undefined || diferencia > 0;
}

function tieneHook(config, evento, patron) {
  if (config?.disableAllHooks === true) return false;
  const grupos = config?.hooks?.[evento];
  return Array.isArray(grupos) && grupos.some((grupo) =>
    Array.isArray(grupo?.hooks) && grupo.hooks.some((hook) =>
      hook?.type === 'command' && typeof hook.command === 'string' && patron.test(hook.command)));
}

// Extrae solo las tablas y asignaciones simples usadas por el validador de Codex.
function configCodexToml(texto = '') {
  const mcp = new Map();
  const plugins = new Map();
  let plugin;
  let tabla;
  let multilinea;
  for (const linea of texto.split(/\r?\n/)) {
    if (multilinea) {
      if (linea.includes(multilinea)) multilinea = undefined;
      continue;
    }

    const inicio = linea.match(/^\s*[^#=]+\s*=\s*("""|''')/);
    if (inicio && !linea.slice(inicio[0].length).includes(inicio[1])) {
      multilinea = inicio[1];
      continue;
    }
    if (/^\s*\[/.test(linea)) {
      const esMcp = /^\s*\[mcp_servers\.(?:context7|"context7"|'context7')\s*\]\s*(?:#.*)?$/.test(linea);
      plugin = linea.match(/^\s*\[plugins\.\s*(["'])([\w-]+@[\w-]+)\1\s*\]\s*(?:#.*)?$/)?.[2];
      tabla = esMcp ? mcp : undefined;
      continue;
    }
    const campo = linea.match(/^\s*(enabled|command|url)\s*=\s*(true|false|"(?:[^"\\]|\\.)+"|'[^']+')\s*(?:#.*)?$/);
    if (campo) {
      tabla?.set(campo[1], campo[2]);
      if (plugin && campo[1] === 'enabled') plugins.set(plugin, campo[2] === 'true');
    }
  }
  return {
    mcp: mcp.get('enabled') !== 'false' && ['url', 'command'].some((clave) => /^["']/.test(mcp.get(clave))),
    pluginActivo: (id) => plugins.get(id) === true,
  };
}

export function validarPc({ claude, cwd, home, fs = disco, spawn }) {
  const cliente = claude ? '.claude' : '.codex';
  const agente = claude ? 'Claude Code' : 'Codex';
  const general = 'general.md';
  const ahorro = 'ahorro-contexto.md';
  const contexto = ahorro + '#context-mode-v2';
  const planificacion = 'planificacion.md';
  const comprobaciones = [];
  let seccion = comunes;

  function informar(ok, nombre, guia, ayuda, { opcional = false, detalle = ok ? 'Verificado' : 'No detectado' } = {}) {
    comprobaciones.push(comprobacion(seccion, nombre, ok ? 'OK' : opcional ? 'AVISO' : 'FALTA',
      detalle, ayuda, guiaGlobal + guia));
  }

  const texto = (ruta) => leer(() => fs.readFileSync(ruta, 'utf8'))?.replace(/^\uFEFF/, '');
  const json = (ruta) => leer(() => JSON.parse(texto(ruta)));
  const skill = (nombre) => (claude ? ['.claude'] : ['.agents', '.codex'])
    .some((base) => fs.existsSync(join(home, base, 'skills', nombre, 'SKILL.md')));
  const entradas = (ruta) => leer(() => fs.readdirSync(ruta, { withFileTypes: true })) ?? [];
  const tieneArchivos = (ruta) => entradas(ruta).some((entrada) => entrada.isFile() ||
    (entrada.isDirectory() && tieneArchivos(join(ruta, entrada.name))));

  function version(binario, nombre, prefijo, guia, accion, { minimo, opcional = false } = {}) {
    const resultado = consultar(cwd, spawn, "$comando = Get-Command '" + binario +
      "' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1; " +
      "if (!$comando) { exit 1 }; & $comando.Source '--version'; exit $LASTEXITCODE", 15_000);
    const salida = resultado?.status === 0 ? resultado.stdout ?? '' : '';
    const coincidencia = salida.match(new RegExp(
      '^' + prefijo + formatoVersion + '(-[0-9A-Za-z.-]+)?(?=\\.windows\\.[0-9]+\\b|[\\s+]|$)', 'm'));
    const detectada = coincidencia && { numero: coincidencia[1], preliminar: Boolean(coincidencia[2]) };
    const ok = Boolean(detectada && (!minimo || cumpleMinimo(detectada, minimo)));
    const detalle = detectada ? detectada.numero + (detectada.preliminar ? ' (preliminar)' : '') : 'Versión no detectada';
    informar(ok, nombre, guia, accion, { detalle, opcional });
    return detectada;
  }

  const requisitos = general + '#requisitos-comunes';
  version('git.exe', 'Git', 'git version ', requisitos, 'Consulta la instalación de Git para Windows');
  const node = version('node.exe', 'Node.js', 'v', requisitos, 'Usa Node.js 22.20.0 o posterior', { minimo: [22, 20, 0] });
  version('npx.cmd', 'npx.cmd', '', requisitos, 'Comprueba npx.cmd --version');
  version('npm.cmd', 'npm.cmd', '', requisitos, 'Comprueba npm.cmd --version');

  seccion = agente;
  if (claude) {
    version('claude', 'Claude Code CLI', '', general + '#claude-code', 'Consulta la instalación de Claude Code');
  } else {
    version('codex', 'Codex CLI', '(?:codex(?:-cli)? )?', general + '#codex', 'Consulta la instalación de Codex CLI');
    informar(false, 'Codex Desktop', general + '#codex',
      'Comprueba que la app esté instalada', { opcional: true, detalle: 'No verificable por CLI' });
    const credenciales = leer(() => fs.statSync(join(home, cliente, 'auth.json'), { throwIfNoEntry: false }))?.isFile();
    informar(credenciales, 'Sesión de Codex', general + '#codex', 'Inicia sesión con codex login', {
      opcional: true, detalle: credenciales ? 'Credenciales presentes (sin validar)' : 'Credenciales no detectadas',
    });
  }

  const archivo = join(home, cliente, claude ? 'CLAUDE.md' : 'AGENTS.md');
  const esperado = normalizar(texto(instruccionesGlobales));
  informar(Boolean(esperado && normalizar(texto(archivo))?.includes(esperado)),
    'Instrucciones globales', general + (claude ? '#claude-code' : '#codex'), 'Añade el contenido de AGENTS.global.md');

  seccion = ahorroContexto;
  version('ccusage', 'ccusage', '(?:ccusage |v)?', ahorro + '#ccusage', 'Comprueba la instalación de ccusage',
    { opcional: true });
  version('context-mode', 'Context Mode CLI', '(?:context-mode |v)?', contexto,
    'Comprueba la instalación de la CLI de Context Mode', { opcional: true });
  informar(cumpleMinimo(node, [24, 15, 0]), 'Node.js para Context Mode', ahorro + '#requisitos-compartidos',
    'Context Mode v2 requiere Node.js 24.15.0 o posterior', { opcional: true, detalle: node?.numero ?? 'Versión no detectada' });
  version('rtk.exe', 'RTK', 'rtk ', ahorro + '#rtk',
    'Usa RTK 0.37.2 o posterior', { minimo: [0, 37, 2] });
  const hooks = json(join(home, cliente, claude ? 'settings.json' : 'hooks.json'));
  const hookRtk = /(?:^|[\\/"'\s])rtk(?:\.exe)?["']?\s+hook\b|(?:^|[\\/"'\s])rtk-rewrite\.(?:sh|ps1)["']?(?=\s|$)/i;
  informar(tieneHook(hooks, 'PreToolUse', hookRtk), 'Hook RTK',
    ahorro + (claude ? '#hook-de-claude-code' : '#habilita-el-hook-para-codex-desktop'), 'Revisa el hook global de RTK');

  let pluginActivo;
  let superpowers;
  if (claude) {
    const registro = json(join(home, cliente, 'plugins', 'installed_plugins.json'));
    pluginActivo = (id) => {
      const instalaciones = registro?.plugins?.[id];
      return hooks?.enabledPlugins?.[id] === true && Array.isArray(instalaciones) &&
        instalaciones.some((instalacion) => instalacion?.scope === 'user' &&
          typeof instalacion.installPath === 'string' && fs.existsSync(instalacion.installPath));
    };
    informar(pluginActivo('caveman@caveman'), 'Caveman', ahorro + '#caveman-en-claude-code',
      'Revisa la instalación y habilitación del plugin');
    informar(pluginActivo(context7), 'Context7', 'documentacion-tecnica.md#claude-code',
      'Revisa el plugin y la conexión MCP en Claude Code');
    informar(pluginActivo('context-mode@context-mode'), 'Context Mode plugin', ahorro + '#context-mode-en-claude-code',
      'Revisa la instalación y habilitación del plugin', { opcional: true });
    superpowers = pluginActivo('superpowers@claude-plugins-official');
  } else {
    informar(skill('caveman') && tieneHook(hooks, 'SessionStart', /[\\/]codex-sessionstart\.(?:js|mjs)["']?(?=\s|$)/i),
      'Caveman', ahorro + '#caveman-en-codex', 'Revisa la skill y su hook SessionStart');

    const config = configCodexToml(texto(join(home, cliente, 'config.toml')));
    pluginActivo = config.pluginActivo;
    const cachePlugins = join(home, cliente, 'plugins', 'cache');
    const cache = join(cachePlugins, 'context7-marketplace', 'context7');
    const mcpDelPlugin = pluginActivo(context7) && (leer(() => fs.readdirSync(cache)) ?? []).some((version) => {
      const servidor = json(join(cache, version, '.mcp.json'))?.mcpServers?.context7;
      return [servidor?.url, servidor?.command].some((valor) => typeof valor === 'string' && valor.trim());
    });
    informar(config.mcp || mcpDelPlugin, 'Context7 MCP', 'documentacion-tecnica.md#codex',
      'Revisa Context7 y su conexión MCP en Codex');
    superpowers = entradas(cachePlugins).some((marketplace) =>
      marketplace.isDirectory() && tieneArchivos(join(cachePlugins, marketplace.name, 'superpowers')));

    const guiaContextoCodex = ahorro + '#context-mode-en-codex';
    const cacheContexto = leer(() => fs.statSync(join(cachePlugins, 'context-mode'), { throwIfNoEntry: false }));
    informar(cacheContexto?.isDirectory(), 'Context Mode plugin', guiaContextoCodex,
      'Revisa la caché del plugin', { opcional: true });
    informar(false, 'Hooks de Context Mode', guiaContextoCodex,
      'Para comprobar la confianza, ejecuta context-mode doctor', { opcional: true, detalle: 'Confianza sin comprobar' });
  }

  seccion = skills;
  informar(false, 'CLI de skills', general + '#comprobar-las-skills-instaladas',
    'Comprueba con npx.cmd skills@latest list', { opcional: true, detalle: 'Comprobación manual' });
  informar(skill('find-skills'), 'find-skills', general + '#buscar-otras-skills', 'Revisa la skill global');
  for (const nombre of ['grill-me', 'grilling']) {
    informar(skill(nombre), nombre, planificacion + '#poner-a-prueba-planes-y-decisiones', 'Revisa la skill global');
  }
  informar(superpowers, 'Superpowers', planificacion + '#superpowers', 'Revisa el plugin en el cliente', {
    detalle: superpowers ? (claude ? 'Habilitado en la configuración local' : 'Presente en la caché de plugins')
      : 'No detectado',
  });

  seccion = 'Plugins .NET';
  const guiaDotnet = 'dotnet.md#' + (claude ? 'claude-code' : 'codex');
  for (const nombre of pluginsDotnet) {
    const id = nombre + '@dotnet-agent-skills';
    const activo = pluginActivo(id);
    informar(activo, id, guiaDotnet, claude ? 'Revisa este plugin si trabajas con .NET'
      : 'Comprueba en la app si usas este plugin', {
      opcional: true, detalle: activo ? 'Habilitado' : 'No detectado como habilitado',
    });
  }
  const codigoSalida = comprobaciones.some(({ estado }) => estado === 'FALTA') ? 1 : 0;
  return { titulo: `Validación de ${agente}`, carpeta: cwd, home, codigoSalida, comprobaciones };
}
