# Herramientas comunes para repositorios de código

Elige las guías según el trabajo que hagas en el repositorio.

- [Exploración de código](exploracion-codigo/README.md) para navegar por símbolos, llamadas y dependencias con Serena o GitNexus.
- [Arquitectura](arquitectura.md) para documentar decisiones y revisar el diseño de módulos.
- [Depuración y calidad](calidad.md) para diagnosticar fallos, revisar cambios, auditar la seguridad y mantener el código sencillo.

Instala las skills desde la raíz del repositorio y comprueba qué puede cargar cada cliente. [Comprobación por usuario y repositorio](../../global/general.md#comprobar-las-skills-instaladas).

## Setup para Angular y ASP.NET

Desde la carpeta del proyecto, abre el menú y elige `1) Preparar el proyecto de la carpeta actual`. [Ejecutar con un comando](../../../README.md#ejecutar-con-un-comando).

Las opciones `2) Validar Claude Code` y `3) Validar Codex` comprueban la configuración de usuario en solo lectura. La opción `4) Comprobar estado` consulta las herramientas y los archivos de la carpeta actual.

El [script de setup](../setup-proyecto.ps1) copia las skills comunes de arquitectura, depuración y calidad a `.agents/skills/` para Codex y a `.claude/skills/` para Claude Code. Las skills comunes incluyen `security-audit`. Angular añade `angular-developer`, `frontend-design`, `web-design-guidelines` e `impeccable`. ASP.NET usa solo las skills comunes. Instala los [plugins de .NET](../../global/dotnet.md) por usuario si los necesitas.

Usa **CMD normal** con Git y Node.js 22.20.0 o posterior para [`skills@1.9.1`](https://registry.npmjs.org/skills/1.9.1), la versión predeterminada. Usa `-VersionCli` para elegir otra versión exacta y comprueba su requisito de Node.js. Adapta la ruta de los ejemplos a tu copia de `agent-setup`. Usa el script desde esa copia si activas Serena o GitNexus, porque necesita leer la plantilla de exploración junto al script.

Abre CMD en la raíz del proyecto que quieres preparar y ejecuta únicamente el comando correspondiente a su tecnología.

### Angular — Frontend

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ruta\agent-setup\windows\por-proyecto\setup-proyecto.ps1" -Tipo Angular -RutaProyecto "." -SoloPlan
```

### ASP.NET — Backend

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\ruta\agent-setup\windows\por-proyecto\setup-proyecto.ps1" -Tipo AspNet -RutaProyecto "." -SoloPlan
```

`-RutaProyecto "."` identifica el directorio actual de CMD. Ejecuta el comando desde la raíz del repositorio Git. `-Forzar` omite esa comprobación si preparas deliberadamente otra carpeta. La protección de destinos rechaza los enlaces y puntos de reanálisis. `-ExecutionPolicy Bypass` se aplica al proceso de PowerShell iniciado por el comando, sin cambiar la política permanente del equipo.

`-SoloPlan` activa `-WhatIf`. Quita el interruptor cuando quieras aplicar el plan. El script conserva los grupos cuyas skills ya existen en ambos clientes. Usa `-Actualizar` para volver a copiarlos. Para fijar un origen, revisa su código y escribe el SHA completo del commit en su campo `Ref` en la tabla al inicio del script. Si `Ref` está vacío, el script avisa «sin fijar» y la CLI usa la revisión predeterminada del origen.

El script crea `AGENTS.md` si falta y añade la importación `@AGENTS.md` en `CLAUDE.md` si aún no existe. Añade `-Serena`, `-GitNexus` o ambos para preparar [la exploración de código](exploracion-codigo/README.md). Estos interruptores añaden el bloque compartido de exploración y las exclusiones locales a `.gitignore`.
