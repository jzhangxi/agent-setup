import * as disco from 'node:fs';
import { join } from 'node:path';

// PowerShell permite consultar también los lanzadores .cmd de npm en Windows.
const consulta = `
$git = $null
foreach ($nombre in 'node', 'npx', 'git', 'claude', 'codex', 'serena', 'gitnexus', 'rtk') {
    $comando = Get-Command $nombre -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$comando) {
        Write-Output ("$($nombre): fuera de PATH")
        continue
    }
    if ($nombre -eq 'git') { $git = $comando.Source }
    $version = & $comando.Source --version 2>$null
    if ($LASTEXITCODE -eq 0 -and $version) {
        Write-Output ("$($nombre): " + ($version -join ' '))
    } else {
        Write-Output ("$($nombre): en PATH, versión no disponible")
    }
}
$raiz = 'no'
if ($git) {
    $dentro, $prefijo = & $git rev-parse --is-inside-work-tree --show-prefix 2>$null
    if ($LASTEXITCODE -eq 0 -and $dentro -eq 'true' -and !$prefijo) { $raiz = 'sí' }
} else {
    $raiz = 'sin Git en PATH'
}
Write-Output ("Raíz Git: $raiz")
`;

export function estado({ cwd, powershell, print }) {
  const codigo = powershell(['-NonInteractive', '-Command', consulta]);
  for (const archivo of ['AGENTS.md', 'CLAUDE.md', '.agents', '.claude', '.serena', '.gitnexus']) {
    print(`${archivo}: ${disco.existsSync(join(cwd, archivo)) ? 'presente' : 'ausente'}`);
  }
  return codigo;
}

const guias = new URL('../windows/global/', import.meta.url);
const instruccionesGlobales = new URL('../AGENTS.global.md', import.meta.url);
const context7 = 'context7@context7-marketplace';
const formatoVersion = '([0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6})';

function leer(operacion) {
  try {
    return operacion();
  } catch {
    // Los errores del sistema y del parser pueden incluir datos privados.
    return undefined;
  }
}

function normalizar(texto) {
  return texto?.replace(/^\uFEFF/, '').replace(/\s+/g, ' ').trim();
}

function cumpleMinimo(version, minimo) {
  const actual = version.split('.').map(Number);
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

// Extrae solo las tablas y asignaciones simples que usa Context7.
function context7Toml(texto = '') {
  const mcp = new Map();
  const plugin = new Map();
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
      const esPlugin = /^\s*\[plugins\.(?:"context7@context7-marketplace"|'context7@context7-marketplace')\s*\]\s*(?:#.*)?$/.test(linea);
      tabla = esMcp ? mcp : esPlugin ? plugin : undefined;
      continue;
    }
    const campo = linea.match(/^\s*(enabled|command|url)\s*=\s*(true|false|"(?:[^"\\]|\\.)+"|'[^']+')\s*(?:#.*)?$/);
    if (campo) tabla?.set(campo[1], campo[2]);
  }
  return {
    mcp: mcp.get('enabled') !== 'false' && ['url', 'command'].some((clave) => /^["']/.test(mcp.get(clave))),
    plugin: plugin.get('enabled') === 'true',
  };
}

export function validarPc({ claude, cwd, home, fs = disco, spawn, print }) {
  const cliente = claude ? '.claude' : '.codex';
  const general = 'general.md';
  const ahorro = 'ahorro-contexto.md';
  let codigo = 0;

  function informar(ok, nombre, guia, accion, { opcional = false, detalle = '' } = {}) {
    const nivel = ok ? 'OK' : opcional ? 'AVISO' : 'FALTA';
    if (nivel === 'FALTA') codigo = 1;
    print(nivel + ' ' + nombre + ' — ' + detalle + accion + ' (' + new URL(guia, guias).href + ')');
  }

  const texto = (ruta) => leer(() => fs.readFileSync(ruta, 'utf8'))?.replace(/^\uFEFF/, '');
  const json = (ruta) => leer(() => JSON.parse(texto(ruta)));
  const skill = (nombre) => (claude ? ['.claude'] : ['.agents', '.codex'])
    .some((base) => fs.existsSync(join(home, base, 'skills', nombre, 'SKILL.md')));

  // Solo se ejecutan consultas fijas. PowerShell resuelve los lanzadores .cmd de Windows.
  function consultarVersion(binario) {
    const comando = "& '" + binario + "' '--version'; exit $LASTEXITCODE";
    const resultado = leer(() => spawn('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-Command', comando,
    ], { cwd, shell: false, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 15_000 }));
    return resultado?.status === 0 ? resultado.stdout ?? '' : '';
  }

  function version(binario, nombre, prefijo, guia, accion, minimo) {
    const salida = consultarVersion(binario);
    const detectada = salida.match(new RegExp('^' + prefijo + formatoVersion + '(?=[.\\s+-]|$)', 'm'))?.[1];
    const ok = Boolean(detectada && (!minimo || cumpleMinimo(detectada, minimo)));
    const detalle = detectada ? detectada + '. ' : '';
    informar(ok, nombre, guia, accion, { detalle });
  }

  if (claude) {
    const requisitos = general + '#requisitos-comunes';
    version('git', 'Git', 'git version ', requisitos, 'Consulta la instalación de Git para Windows');
    version('node', 'Node.js', 'v', requisitos, 'Usa Node.js 22.20.0 o posterior', [22, 20, 0]);
    version('npx.cmd', 'npx.cmd', '', requisitos, 'Comprueba que npx.cmd esté en PATH');
    version('claude', 'Claude Code CLI', '', general + '#claude-code', 'Consulta la instalación de Claude Code');
  } else {
    version('codex', 'Codex CLI', 'codex-cli ', general + '#codex', 'Consulta la instalación de Codex CLI');
    // `codex login status` escribe en disco: solo se comprueba que exista el archivo de credenciales, sin leerlo.
    // Que exista no prueba que la sesión siga vigente.
    informar(fs.existsSync(join(home, '.codex', 'auth.json')), 'Credenciales de Codex (existencia, no validez)',
      general + '#codex', 'Inicia sesión con codex login', { opcional: true });
  }

  const archivo = join(home, cliente, claude ? 'CLAUDE.md' : 'AGENTS.md');
  const esperado = normalizar(texto(instruccionesGlobales));
  informar(Boolean(esperado && normalizar(texto(archivo))?.includes(esperado)),
    'Instrucciones globales', general + (claude ? '#claude-code' : '#codex'), 'Añade el contenido de AGENTS.global.md');

  version('rtk', 'RTK', 'rtk ', ahorro + '#rtk', claude
    ? 'Usa RTK 0.37.2 o posterior para el hook' : 'Comprueba la instalación de RTK', claude ? [0, 37, 2] : undefined);
  const hooks = json(join(home, cliente, claude ? 'settings.json' : 'hooks.json'));
  const hookRtk = /(?:^|[\\/"'\s])rtk(?:\.exe)?["']?\s+hook\b|(?:^|[\\/"'\s])rtk-rewrite\.(?:sh|ps1)["']?(?=\s|$)/i;
  informar(tieneHook(hooks, 'PreToolUse', hookRtk), 'Hook RTK',
    ahorro + (claude ? '#hook-de-claude-code' : '#habilita-el-hook-para-codex-desktop'), 'Revisa el hook global de RTK');

  if (claude) {
    const registro = json(join(home, cliente, 'plugins', 'installed_plugins.json'));
    const pluginActivo = (id) => {
      const instalaciones = registro?.plugins?.[id];
      return hooks?.enabledPlugins?.[id] === true && Array.isArray(instalaciones) &&
        instalaciones.some((instalacion) => instalacion?.scope === 'user' &&
          typeof instalacion.installPath === 'string' && fs.existsSync(instalacion.installPath));
    };
    informar(pluginActivo('caveman@caveman'), 'Caveman', ahorro + '#caveman-en-claude-code',
      'Revisa la instalación y habilitación del plugin');
    informar(pluginActivo(context7), 'Context7', 'documentacion-tecnica.md#claude-code',
      'Revisa el plugin y la conexión MCP en Claude Code');
    informar(skill('find-skills'), 'find-skills', general + '#buscar-otras-skills', 'Revisa la skill global');
    for (const nombre of ['dotnet', 'dotnet-aspnetcore', 'dotnet-data', 'dotnet-test', 'dotnet-diag', 'dotnet-nuget']) {
      const id = nombre + '@dotnet-agent-skills';
      informar(pluginActivo(id), id, 'dotnet.md#claude-code', 'Revisa este plugin si trabajas con .NET', { opcional: true });
    }
  } else {
    informar(skill('caveman') && tieneHook(hooks, 'SessionStart', /[\\/]codex-sessionstart\.(?:js|mjs)["']?(?=\s|$)/i),
      'Caveman', ahorro + '#caveman-en-codex', 'Revisa la skill y su hook SessionStart');

    const config = context7Toml(texto(join(home, cliente, 'config.toml')));
    const cache = join(home, cliente, 'plugins', 'cache', 'context7-marketplace', 'context7');
    const mcpDelPlugin = config.plugin && (leer(() => fs.readdirSync(cache)) ?? []).some((version) => {
      const servidor = json(join(cache, version, '.mcp.json'))?.mcpServers?.context7;
      return [servidor?.url, servidor?.command].some((valor) => typeof valor === 'string' && valor.trim());
    });
    informar(config.mcp || mcpDelPlugin, 'Context7 MCP', 'documentacion-tecnica.md#codex',
      'Revisa Context7 y su conexión MCP en Codex');
    informar(skill('find-skills'), 'find-skills', general + '#buscar-otras-skills', 'Revisa la skill global');
    for (const nombre of ['grill-me', 'grilling']) {
      informar(skill(nombre), nombre, 'planificacion.md#poner-a-prueba-planes-y-decisiones', 'Revisa la skill global');
    }
  }
  return codigo;
}
