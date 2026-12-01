import * as disco from 'node:fs';
import { join } from 'node:path';

// PowerShell permite consultar también los lanzadores .cmd de npm en Windows.
const consulta = String.raw`
$git = $null
foreach ($nombre in 'node', 'npx', 'git', 'claude', 'codex', 'serena', 'gitnexus', 'rtk') {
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

export function validarPc({ claude, cwd, home, fs = disco, spawn, print }) {
  const cliente = claude ? '.claude' : '.codex';
  const general = 'general.md';
  const ahorro = 'ahorro-contexto.md';
  const planificacion = 'planificacion.md';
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

  // Get-Command localiza los lanzadores .cmd sin ejecutarlos.
  function consultar(comando) {
    return leer(() => spawn('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-Command', comando,
    ], { cwd, shell: false, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 15_000 }));
  }

  function enPath(binario, nombre, guia, accion) {
    const resultado = consultar("if (Get-Command '" + binario + "' -CommandType Application -ErrorAction SilentlyContinue) { exit 0 }; exit 1");
    const presente = resultado?.status === 0;
    informar(presente, nombre, guia, presente ? 'en PATH' : accion);
  }

  function version(binario, nombre, prefijo, guia, accion, minimo) {
    const resultado = consultar("& '" + binario + ".exe' '--version'; exit $LASTEXITCODE");
    const salida = resultado?.status === 0 ? resultado.stdout ?? '' : '';
    const detectada = salida.match(new RegExp('^' + prefijo + formatoVersion + '(?=[.\\s+-]|$)', 'm'))?.[1];
    const ok = Boolean(detectada && (!minimo || cumpleMinimo(detectada, minimo)));
    const detalle = detectada ? detectada + '. ' : '';
    informar(ok, nombre, guia, accion, { detalle });
  }

  const requisitos = general + '#requisitos-comunes';
  version('git', 'Git', 'git version ', requisitos, 'Consulta la instalación de Git para Windows');
  version('node', 'Node.js', 'v', requisitos, 'Usa Node.js 22.20.0 o posterior', [22, 20, 0]);
  enPath('npx.cmd', 'npx.cmd', requisitos, 'Comprueba que npx.cmd esté en PATH');

  if (claude) {
    enPath('claude', 'Claude Code CLI', general + '#claude-code', 'Consulta la instalación de Claude Code');
  } else {
    enPath('codex', 'Codex CLI', general + '#codex', 'Consulta la instalación de Codex CLI');
    const credenciales = leer(() => fs.statSync(join(home, cliente, 'auth.json'), { throwIfNoEntry: false }))?.isFile();
    informar(credenciales, 'Sesión de Codex', general + '#codex', credenciales
      ? 'credenciales presentes (validez no comprobada: codex login status escribe en disco)'
      : 'inicia sesión con codex login', { opcional: true });
  }

  const archivo = join(home, cliente, claude ? 'CLAUDE.md' : 'AGENTS.md');
  const esperado = normalizar(texto(instruccionesGlobales));
  informar(Boolean(esperado && normalizar(texto(archivo))?.includes(esperado)),
    'Instrucciones globales', general + (claude ? '#claude-code' : '#codex'), 'Añade el contenido de AGENTS.global.md');

  version('rtk', 'RTK', 'rtk ', ahorro + '#rtk',
    'Revisa la instalación de RTK y la versión que requiere el hook', claude ? [0, 37, 2] : undefined);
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
    superpowers = pluginActivo('superpowers@claude-plugins-official');
  } else {
    informar(skill('caveman') && tieneHook(hooks, 'SessionStart', /[\\/]codex-sessionstart\.(?:js|mjs)["']?(?=\s|$)/i),
      'Caveman', ahorro + '#caveman-en-codex', 'Revisa la skill y su hook SessionStart');

    const config = configCodexToml(texto(join(home, cliente, 'config.toml')));
    pluginActivo = config.pluginActivo;
    const cache = join(home, cliente, 'plugins', 'cache', 'context7-marketplace', 'context7');
    const mcpDelPlugin = pluginActivo(context7) && (leer(() => fs.readdirSync(cache)) ?? []).some((version) => {
      const servidor = json(join(cache, version, '.mcp.json'))?.mcpServers?.context7;
      return [servidor?.url, servidor?.command].some((valor) => typeof valor === 'string' && valor.trim());
    });
    informar(config.mcp || mcpDelPlugin, 'Context7 MCP', 'documentacion-tecnica.md#codex',
      'Revisa Context7 y su conexión MCP en Codex');
    superpowers = pluginActivo('superpowers@openai-curated') || pluginActivo('superpowers@openai-curated-remote');
  }

  informar(skill('find-skills'), 'find-skills', general + '#buscar-otras-skills', 'Revisa la skill global');
  for (const nombre of ['grill-me', 'grilling']) {
    informar(skill(nombre), nombre, planificacion + '#poner-a-prueba-planes-y-decisiones', 'Revisa la skill global');
  }
  informar(superpowers, 'Superpowers', planificacion + '#superpowers',
    superpowers ? 'Habilitado en la configuración local' : 'Sin confirmar en la configuración local. Revisa el plugin en el cliente');

  const guiaDotnet = 'dotnet.md#' + (claude ? 'claude-code' : 'codex');
  for (const nombre of pluginsDotnet) {
    const id = nombre + '@dotnet-agent-skills';
    const activo = pluginActivo(id);
    informar(activo, id, guiaDotnet, activo ? 'Habilitado en la configuración local'
      : claude ? 'Revisa este plugin si trabajas con .NET' : 'Comprueba en la app si usas este plugin', { opcional: true });
  }
  return codigo;
}
