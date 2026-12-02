# agent-setup

Este repositorio documenta la configuración de Claude Code y Codex Desktop en Windows nativo. Instala las herramientas compartidas una vez y aplica a cada cliente los pasos de configuración que le correspondan.

Consulta el [Índice de herramientas, fuentes oficiales y comprobaciones](windows/indice.md) para ver qué recursos cubre el repositorio y cómo comprobar su disponibilidad.

## Ejecutar con un comando

Con Git y Node.js 22.20 o posterior, abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
npx github:jzhangxi/agent-setup
```

El menú permite preparar el proyecto actual (Angular o ASP.NET, con Serena y GitNexus opcionales), validar Claude Code, validar Codex, comprobar el estado de la carpeta actual o salir. La preparación del proyecto muestra el plan y pide confirmación.

Las dos validaciones del PC son de solo lectura y también funcionan sin menú con `--validar-claude` o `--validar-codex`. Los avisos y las faltas incluyen una acción y una ruta de guía relativa al repositorio. Los validadores salen con código 1 si hay alguna falta y con código 0 en los demás casos. Usa `--home <dir>` para comprobar otro directorio de usuario.

Los validadores y `--estado` admiten `--ascii` para usar marcas entre corchetes, y `--json` para scripts. El JSON incluye las rutas evaluadas, el resumen, el código de salida y la lista `comprobaciones`. La salida redirigida es texto plano por defecto. Define `NO_COLOR` para desactivar el color en la terminal.

Ejemplo abreviado de `--validar-codex` en una terminal compatible:

```text
Validación de Codex
Carpeta: C:\proyectos\mi-app
Home: C:\Users\Ana

Requisitos comunes
✔ OK    Git      2.50.0
✔ OK    Node.js  24.15.0

Codex
⚠ AVISO Codex Desktop  No verificable por CLI
        → Comprueba que la app esté instalada (windows/global/general.md#codex)

2 correctas, 1 avisos, 0 faltas

Qué hacer
1. Codex Desktop - Comprueba que la app esté instalada
```

- **Ambos** consultan con `--version` Git, Node.js (mínimo 22.20.0), `npx.cmd`, `npm.cmd` y RTK (mínimo 0.37.2). También revisan el hook de RTK, las instrucciones globales y las skills `find-skills`, `grill-me` y `grilling`. Las versiones preliminares quedan fuera de los mínimos.
- **Claude Code** consulta la versión de su CLI y revisa la instalación y habilitación de Caveman, Context7, Superpowers y, como comprobaciones opcionales, Context Mode y los seis plugins de .NET.
- **Codex** consulta la versión de su CLI, comprueba la existencia de `~/.codex/auth.json` y revisa Caveman con su hook, Context7 MCP y los seis plugins opcionales de .NET. Comprobar la validez de la sesión con `codex login status` puede escribir en disco. Busca archivos de Superpowers en `~/.codex/plugins/cache/*/superpowers` y comprueba la presencia opcional de `~/.codex/plugins/cache/context-mode`.
- **Avisos y comprobaciones manuales**. Ambos consultan la versión de `ccusage` y de la CLI de Context Mode, avisan si Node.js es inferior a 24.15.0 para Context Mode y remiten a `npx.cmd skills@latest list`. Codex remite a la app para confirmar que Desktop esté instalado y a `context-mode doctor` para comprobar la confianza de los hooks. Los comandos de comprobación manual quedan a cargo del usuario.

Vuelve a ejecutar el comando para obtener la versión de la rama por defecto desde GitHub. Fija una etiqueta con `npx "github:jzhangxi/agent-setup#<tag>"` para repetir la misma versión. El paquete se descarga en la caché de npm. [Documentación de npx](https://docs.npmjs.com/cli/npx/).

Si PowerShell bloquea `npx.ps1`, usa `npx.cmd` en su lugar. Ante `EALLOWGIT` en npm 12 o posterior, usa `npx.cmd --allow-git=root github:jzhangxi/agent-setup`. [Configuración de Git en npm](https://docs.npmjs.com/cli/v12/using-npm/config/#allow-git).

## Clonar el repositorio

Clona el repositorio desde PowerShell con Git instalado.

```powershell
git clone https://github.com/jzhangxi/agent-setup.git
cd agent-setup
```

Desde el repositorio clonado puedes validar con Node.js directamente y evitar el uso de la caché de `npx`.

```powershell
node bin/agent-setup.mjs --validar-claude
node bin/agent-setup.mjs --validar-codex
```

## Configurar un PC nuevo

1. Comprueba los requisitos compartidos y sigue la [configuración general de los clientes que uses](windows/global/general.md).
2. [Instala y verifica RTK](windows/global/ahorro-contexto.md#rtk) en ese PC.
3. [Instala y verifica Caveman](windows/global/ahorro-contexto.md#caveman) en los clientes que uses.
4. Abre el proyecto en tu cliente y añade las herramientas que requiera su tecnología o su flujo de trabajo.

## Herramientas globales

Configúralas una vez en el equipo o en tu cuenta de Windows, según indique cada guía. Sirven para trabajar en distintos proyectos.

- [Configuración general](windows/global/general.md)
- [Planificación y decisiones](windows/global/planificacion.md)
- [Documentación técnica con Context7](windows/global/documentacion-tecnica.md)
- [Instalación de plugins de .NET](windows/global/dotnet.md)
- [Medición del consumo con ccusage y ahorro de contexto](windows/global/ahorro-contexto.md)

## Herramientas por proyecto

Guarda las convenciones compartidas en `AGENTS.md`. Si el proyecto usa `CLAUDE.md`, añade `@AGENTS.md` para cargar esas reglas. Las skills por proyecto quedan en `.claude/skills/` para Claude Code y en `.agents/skills/` para Codex.

- [Herramientas comunes para repositorios de código](windows/por-proyecto/general/README.md) para explorar código, revisar arquitectura, depurar y comprobar cambios. Incluye el [setup para Angular y ASP.NET](windows/por-proyecto/general/README.md#setup-para-angular-y-aspnet).
- [Diseño y revisión frontend](windows/por-proyecto/frontend/README.md) para proyectos con interfaz web.
- [Angular en el CMS](windows/por-proyecto/angular/README.md) para instalar y compartir la skill de Angular.
- [Skills de .NET 10](windows/por-proyecto/dotnet/README.md) para proyectos .NET y según las necesidades de cada uno.

## Versiones y archivos locales

El repositorio guarda las instrucciones, los comandos y los scripts. Los binarios, las credenciales, el historial y la configuración local generada, como `hooks.json`, quedan fuera del repositorio.

Los instaladores fijan las versiones de RTK y de la CLI de skills. Consulta cómo [verificar el ZIP de RTK](windows/global/ahorro-contexto.md#instala-rtk-en-powershell-como-administrador) y cómo [fijar las revisiones de las skills](windows/por-proyecto/general/README.md#setup-para-angular-y-aspnet).
