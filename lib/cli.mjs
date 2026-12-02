import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { estado, validarPc } from './estado.mjs';

const windows = new URL('../windows/', import.meta.url);
const tipos = ['Angular', 'AspNet'];
const validadores = ['validar-claude', 'validar-codex'];
const sinTty = 'Sin terminal interactiva, usa --plan, --estado, --validar-claude, --validar-codex, --help o --proyecto con --yes.';
const ayuda = `Uso de agent-setup
  Sin argumentos     Abrir el menú
  --proyecto Angular|AspNet [--serena] [--gitnexus] [--plan] [--yes]
  --validar-claude [--home <dir>]  Validar Claude Code en solo lectura
  --validar-codex [--home <dir>]   Validar Codex en solo lectura
  --estado           Comprobar herramientas y archivos de la carpeta actual
  --help             Mostrar esta ayuda

--plan muestra la simulación del proyecto. --yes confirma la aplicación.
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
  const acciones = ['proyecto', ...validadores, 'estado', 'help'].filter((accion) => accion in values);
  if (acciones.length !== 1) {
    throw new Error('Indica una sola acción. Consulta --help.');
  }
  const [accion] = acciones;
  const { proyecto: tipo, serena, gitnexus, plan, yes } = values;
  if (accion === 'proyecto' && !tipos.includes(tipo)) {
    throw new Error('Elige Angular o AspNet para --proyecto.');
  }
  if (((serena || gitnexus || plan || yes) && accion !== 'proyecto') ||
      ('home' in values && (!validadores.includes(accion) || !values.home.trim()))) {
    throw new Error('Opciones incompatibles con la acción. Consulta --help.');
  }
  if (validadores.includes(accion)) return { accion, home: values.home };
  return { accion, tipo, serena, gitnexus, plan, yes };
}

function esSi(respuesta) {
  return ['s', 'sí', 'si'].includes(respuesta.toLowerCase());
}

async function menu(preguntar, print) {
  print(`1) Preparar el proyecto de la carpeta actual
2) Validar Claude Code
3) Validar Codex
4) Comprobar estado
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
  tty = process.stdin.isTTY && process.stdout.isTTY,
  spawn = spawnSync,
  fs,
  readline = createInterface,
  print = console.log,
  error = console.error,
} = {}) {
  cwd = resolve(cwd);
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
    if (!tty && !opciones.yes && !opciones.plan && !['estado', 'help', ...validadores].includes(opciones.accion)) {
      throw new Error(sinTty);
    }
    if (opciones.accion === 'menu') opciones = await menu(preguntar, print);
    const { accion, tipo, serena, gitnexus, plan, yes } = opciones;
    if (accion === 'salir') return 0;
    if (accion === 'help') {
      print(ayuda);
      return 0;
    }
    if (accion === 'estado') {
      terminal?.close();
      return estado({ cwd, powershell, print });
    }

    if (validadores.includes(accion)) {
      terminal?.close();
      return validarPc({
        claude: accion === 'validar-claude', cwd, home: resolve(cwd, opciones.home ?? home),
        fs, spawn, print,
      });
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
