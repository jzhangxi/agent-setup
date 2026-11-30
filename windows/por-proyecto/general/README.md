# Herramientas comunes para repositorios de código

Elige las guías según el trabajo que hagas en el repositorio.

- [Exploración de código](exploracion-codigo/README.md) para navegar por símbolos, llamadas y dependencias con Serena o GitNexus.
- [Arquitectura](arquitectura.md) para documentar decisiones y revisar el diseño de módulos.
- [Depuración y calidad](calidad.md) para diagnosticar fallos, revisar cambios, auditar la seguridad y mantener el código sencillo.

Instala las skills desde la raíz del repositorio y comprueba qué puede cargar cada cliente. [Comprobación por usuario y repositorio](../../global/general.md#comprobar-las-skills-instaladas).

## Setup para Angular y ASP.NET

El [script de setup](../setup-proyecto.ps1) copia las skills comunes de arquitectura, depuración y calidad a `.agents/skills/` para Codex y a `.claude/skills/` para Claude Code. Las skills comunes incluyen `security-audit`. Angular añade `angular-developer`, `frontend-design`, `web-design-guidelines` e `impeccable`. ASP.NET usa solo las skills comunes. Instala los [plugins de .NET](../../global/dotnet.md) por usuario si los necesitas.

Usa PowerShell normal con Git y una versión de Node.js compatible con [la CLI de skills](https://github.com/vercel-labs/skills). Desde la raíz de este repositorio, indica la carpeta del proyecto que quieres preparar.

```powershell
.\windows\por-proyecto\setup-proyecto.ps1 -Tipo Angular -RutaProyecto 'C:\Proyectos\MiAngular'
.\windows\por-proyecto\setup-proyecto.ps1 -Tipo AspNet -RutaProyecto 'C:\Proyectos\MiAspNet'
```

Añade `-WhatIf` para ver qué instalaría y qué archivos crearía o actualizaría. El script crea `AGENTS.md` con un encabezado si falta. Crea o actualiza `CLAUDE.md` con la referencia `@AGENTS.md` y conserva las instrucciones existentes. Escribe las reglas comunes en `AGENTS.md`. Si usas Serena o GitNexus, puedes añadir la [plantilla de exploración](exploracion-codigo/AGENTS.code-exploration.md) por separado.
