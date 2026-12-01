# Herramientas comunes para repositorios de código

Elige las guías según el trabajo que hagas en el repositorio.

- [Exploración de código](exploracion-codigo/README.md) para navegar por símbolos, llamadas y dependencias con Serena o GitNexus.
- [Arquitectura](arquitectura.md) para documentar decisiones y revisar el diseño de módulos.
- [Depuración y calidad](calidad.md) para diagnosticar fallos, revisar cambios, auditar la seguridad y mantener el código sencillo.

Instala las skills desde la raíz del repositorio y comprueba qué puede cargar cada cliente. [Comprobación por usuario y repositorio](../../global/general.md#comprobar-las-skills-instaladas).

## Setup para Angular y ASP.NET

El [script de setup](../setup-proyecto.ps1) copia las skills comunes de arquitectura, depuración y calidad a `.agents/skills/` para Codex y a `.claude/skills/` para Claude Code. Las skills comunes incluyen `security-audit`. Angular añade `angular-developer`, `frontend-design`, `web-design-guidelines` e `impeccable`. ASP.NET usa solo las skills comunes. Instala los [plugins de .NET](../../global/dotnet.md) por usuario si los necesitas.

Usa **CMD normal** con Git y una versión de Node.js compatible con [la CLI de skills](https://github.com/vercel-labs/skills). Copia el script `setup-proyecto.ps1` a tu carpeta de scripts o utiliza su ruta absoluta. En los ejemplos se utiliza `C:\Users\Jie\Documents\Dimaim\Scripts\setup-proyecto.ps1`; adapta esa ruta si guardas el instalador en otra ubicación.

Abre CMD en la raíz del proyecto que quieres preparar y ejecuta únicamente el comando correspondiente a su tecnología.

### Angular — Frontend

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\Jie\Documents\Dimaim\Scripts\setup-proyecto.ps1" -Tipo Angular -RutaProyecto "."
```

### ASP.NET — Backend

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\Jie\Documents\Dimaim\Scripts\setup-proyecto.ps1" -Tipo AspNet -RutaProyecto "."
```

`-RutaProyecto "."` identifica el directorio actual de CMD, no la carpeta donde está el instalador. Ejecuta cada comando desde la raíz de su repositorio. `-ExecutionPolicy Bypass` se aplica al proceso de PowerShell iniciado por el comando, sin cambiar la política permanente del equipo.

Añade `-WhatIf` al final del comando para ver qué instalaría y qué archivos crearía o actualizaría. El script crea `AGENTS.md` con un encabezado si falta. Crea o actualiza `CLAUDE.md` con la referencia `@AGENTS.md` y conserva las instrucciones existentes. Escribe las reglas comunes en `AGENTS.md`. Si usas Serena o GitNexus, puedes añadir la [plantilla de exploración](exploracion-codigo/AGENTS.code-exploration.md) por separado.
