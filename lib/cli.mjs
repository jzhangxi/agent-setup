import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { estado } from './estado.mjs';

const windows = new URL('../windows/', import.meta.url);
const tipos = ['Angular', 'AspNet'];
const ayuda = `Uso de agent-setup
  Sin argumentos     Abrir el menú
  --proyecto Angular|AspNet [--serena] [--gitnexus] [--plan] [--yes]
  --pc [--plan] [--yes]
  --estado           Comprobar herramientas y archivos de la carpeta actual
  --help             Mostrar esta ayuda

--plan muestra la simulación sin aplicar cambios. --yes confirma la aplicación.
Sin terminal interactiva, usa --plan, --estado, --help o una acción con --yes.`;

export function parseFlags(args) {
  if (!args.length) return { accion: 'menu' };
  let values;
  try {
    ({ values } = parseArgs({
      args,
      options: {
        proyecto: { type: 'string' },
        pc: { type: 'boolean' },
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
  const acciones = ['proyecto', 'pc', 'estado', 'help'].filter((accion) => accion in values);
  if (acciones.length !== 1) {
    throw new Error('Indica una sola acción entre --proyecto, --pc, --estado y --help.');
  }
  const [accion] = acciones;
  const { proyecto: tipo, serena, gitnexus, plan, yes } = values;
  if (accion === 'proyecto' && !tipos.includes(tipo)) {
    throw new Error('Elige Angular o AspNet para --proyecto.');
  }
  if (((serena || gitnexus) && accion !== 'proyecto') ||
      ((plan || yes) && accion !== 'proyecto' && accion !== 'pc')) {
    throw new Error('Opciones incompatibles con la acción. Consulta --help.');
  }
  return { accion, tipo, serena, gitnexus, plan, yes };
}

function esSi(respuesta) {
  return ['s', 'sí', 'si'].includes(respuesta.toLowerCase());
}

async function menu(preguntar, print) {
  print(`1) Preparar el proyecto de la carpeta actual
2) Preparar este PC
3) Comprobar estado
4) Salir`);
  switch (await preguntar('Elige una opción [1-4]: ')) {
    case '1': {
      const entrada = await preguntar('Tipo de proyecto (Angular o AspNet): ');
      const tipo = tipos.find((nombre) => nombre.toLowerCase() === entrada.toLowerCase());
      if (!tipo) throw new Error('Elige Angular o AspNet.');
      const serena = esSi(await preguntar('¿Activar Serena? [s/N]: '));
      const gitnexus = esSi(await preguntar('¿Activar GitNexus? [s/N]: '));
      return { accion: 'proyecto', tipo, serena, gitnexus };
    }
    case '2': return { accion: 'pc' };
    case '3': return { accion: 'estado' };
    case '4': return { accion: 'salir' };
    default: throw new Error('Opción no válida. Elige un número del 1 al 4.');
  }
}

function instruccionesPc(print) {
  print('Instalar RTK requiere abrir PowerShell como administrador.');
  const guia = readFileSync(new URL('global/delegacion.md', windows), 'utf8');
  const comandos = guia.match(/^\/plugin[^\r\n]+|\/codex:setup(?: --disable-review-gate)?(?=`)/gm);
  print('Ejecuta estos comandos dentro de Claude Code. Usa --disable-review-gate si Review Gate está activado.');
  for (const comando of new Set(comandos)) print(comando);
}

export async function main(args, {
  cwd = process.cwd(),
  tty = process.stdin.isTTY && process.stdout.isTTY,
  spawn = spawnSync,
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
    if (!tty && !opciones.yes && !opciones.plan && !['estado', 'help'].includes(opciones.accion)) {
      throw new Error('Sin terminal interactiva, usa --plan, --estado, --help o una acción con --yes.');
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

    const archivo = accion === 'pc' ? 'global/install-rtk.ps1' : 'por-proyecto/setup-proyecto.ps1';
    const comando = ['-ExecutionPolicy', 'Bypass', '-File', fileURLToPath(new URL(archivo, windows))];
    if (accion === 'proyecto') {
      comando.push('-Tipo', tipo, '-RutaProyecto', cwd);
      if (serena) comando.push('-Serena');
      if (gitnexus) comando.push('-GitNexus');
    } else {
      instruccionesPc(print);
    }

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
