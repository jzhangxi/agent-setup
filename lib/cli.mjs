import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { estado, imprimirInforme, validarPc } from './estado.mjs';

const windows = new URL('../windows/', import.meta.url);
const tipos = ['Angular', 'AspNet'];
const validadores = ['validar-claude', 'validar-codex'];
const informes = [...validadores, 'estado'];
const sinTty = 'Sin terminal interactiva, usa --plan, --estado, --validar-claude, --validar-codex, --help o --proyecto con --yes.';
const ayuda = `Uso de agent-setup
  Sin argumentos     Abrir el menú
  --proyecto Angular|AspNet [--serena] [--gitnexus] [--plan] [--yes]
  --validar-claude [--home <dir>] [--ascii] [--json]  Validar Claude Code en solo lectura
  --validar-codex [--home <dir>] [--ascii] [--json]   Validar Codex en solo lectura
  --estado [--ascii] [--json]  Comprobar herramientas y archivos de la carpeta actual
  --help             Mostrar esta ayuda

--plan muestra la simulación del proyecto. --yes confirma la aplicación.
--ascii usa marcas de estado de texto. --json imprime un informe estructurado.
${sinTty}`;

export function parseFlags(args) {
  if (!args.length) return { accion: 'menu' };
  let values;
  try {
    ({ values } = parseArgs({
      args,
      options: {
        proyecto: { type: 'string' },
        'validar-claude': { type: 'boolean' },
        'validar-codex': { type: 'boolean' },
        home: { type: 'string' },
        estado: { type: 'boolean' },
        ascii: { type: 'boolean' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
        serena: { type: 'boolean' },
        gitnexus: { type: 'boolean' },
        plan: { type: 'boolean' },
        yes: { type: 'boolean' },
      },
    }));
  } catch {
    throw new Error('Argumentos no válidos. Consulta --help.');
  }
  const acciones = ['proyecto', ...informes, 'help'].filter((accion) => accion in values);
  if (acciones.length !== 1) {
    throw new Error('Indica una sola acción. Consulta --help.');
  }
  const [accion] = acciones;
  const { proyecto: tipo, serena, gitnexus, plan, yes, ascii, json, home } = values;
  if (accion === 'proyecto' && !tipos.includes(tipo)) {
    throw new Error('Elige Angular o AspNet para --proyecto.');
  }
  if (((serena || gitnexus || plan || yes) && accion !== 'proyecto') ||
      ((ascii || json) && !informes.includes(accion)) ||
      ('home' in values && (!validadores.includes(accion) || !home.trim()))) {
    throw new Error('Opciones incompatibles con la acción. Consulta --help.');
  }
  if (informes.includes(accion)) return { accion, home, ascii, json };
  return { accion, tipo, serena, gitnexus, plan, yes };
}

function esSi(respuesta) {
  return ['s', 'sí', 'si'].includes(respuesta.toLowerCase());
}

async function menu(preguntar, print) {
  print(`Agent Setup

1) Preparar proyecto · Angular o ASP.NET en la carpeta actual
2) Validar Claude Code · Configuración global
3) Validar Codex · Configuración global
4) Comprobar estado · Herramientas y archivos de la carpeta actual
5) Salir`);
  switch (await preguntar('Elige una opción [1-5]: ')) {
    case '1': {
      const entrada = await preguntar('Tipo de proyecto (Angular o AspNet): ');
      const tipo = tipos.find((nombre) => nombre.toLowerCase() === entrada.toLowerCase());
      if (!tipo) throw new Error('Elige Angular o AspNet.');
      const serena = esSi(await preguntar('¿Activar Serena? [s/N]: '));
      const gitnexus = esSi(await preguntar('¿Activar GitNexus? [s/N]: '));
      return { accion: 'proyecto', tipo, serena, gitnexus };
    }
    case '2': return { accion: 'validar-claude' };
    case '3': return { accion: 'validar-codex' };
    case '4': return { accion: 'estado' };
    case '5': return { accion: 'salir' };
    default: throw new Error('Opción no válida. Elige un número del 1 al 5.');
  }
}

export async function main(args, {
  cwd = process.cwd(),
  home = homedir(),
  tty,
  env = process.env,
  spawn = spawnSync,
  fs,
  readline = createInterface,
  print = console.log,
  error = console.error,
} = {}) {
  cwd = resolve(cwd);
  const ttySalida = tty ?? process.stdout.isTTY;
  const interactiva = tty ?? (process.stdin.isTTY && ttySalida);
  let terminal;
  const cancelacion = new AbortController();
  const preguntar = async (mensaje) => {
    if (!terminal) {
      terminal = readline({ input: process.stdin, output: process.stdout });
      terminal.once('close', () => cancelacion.abort());
    }
    return (await terminal.question(mensaje, { signal: cancelacion.signal })).trim();
  };
  const powershell = (args) => {
    const resultado = spawn('powershell.exe', ['-NoProfile', ...args], { cwd, shell: false, stdio: 'inherit' });
    if (resultado.error) throw resultado.error;
    return resultado.status ?? 1;
  };

  try {
    let opciones = parseFlags(args);
    if (!interactiva && !opciones.yes && !opciones.plan && !['help', ...informes].includes(opciones.accion)) {
      throw new Error(sinTty);
    }
    if (opciones.accion === 'menu') opciones = await menu(preguntar, print);
    const { accion, tipo, serena, gitnexus, plan, yes } = opciones;
    if (accion === 'salir') return 0;
    if (accion === 'help') {
      print(ayuda);
      return 0;
    }
    if (informes.includes(accion)) {
      terminal?.close();
      const informe = accion === 'estado' ? estado({ cwd, fs, spawn })
        : validarPc({ claude: accion === 'validar-claude', cwd, home: resolve(cwd, opciones.home ?? home), fs, spawn });
      imprimirInforme(informe, { print, json: opciones.json, ascii: opciones.ascii, tty: ttySalida, env,
        plataforma: process.platform });
      return informe.codigoSalida;
    }

    const archivo = fileURLToPath(new URL('por-proyecto/setup-proyecto.ps1', windows));
    const comando = ['-ExecutionPolicy', 'Bypass', '-File', archivo, '-Tipo', tipo, '-RutaProyecto', cwd];
    if (serena) comando.push('-Serena');
    if (gitnexus) comando.push('-GitNexus');

    print('Plan de cambios:');
    const codigo = powershell([...comando, '-WhatIf']);
    if (codigo !== 0 || plan) return codigo;
    if (!yes && !esSi(await preguntar('¿Aplicar los cambios? [s/N]: '))) return 0;
    terminal?.close();
    return powershell(comando);
  } catch (fallo) {
    if (fallo.code === 'ABORT_ERR') return 0;
    error(`Error: ${fallo.message}`);
    return 1;
  } finally {
    terminal?.close();
  }
}
