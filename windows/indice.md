# Índice de herramientas para Codex Desktop

Consulta qué cubren las guías, dónde encontrar cada recurso y cómo comprobar su disponibilidad. Ejecuta los comandos en PowerShell. Para las comprobaciones en Codex Desktop, abre un chat nuevo en el proyecto correspondiente.

## Requisitos

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| Codex Desktop | Entorno de trabajo habitual en Windows. | [OpenAI](https://learn.chatgpt.com/docs/app/windows) | Abre un proyecto e inicia un chat. |
| Git para Windows | Clonar repositorios y consultar su historial. | [Git](https://git-scm.com/install/windows) | `git --version`. |
| Node.js, npm y npx | Ejecutar instaladores de skills y herramientas como GitNexus. | [Node.js](https://nodejs.org/en/download) | `node --version`, `npm --version` y `npx --version`. Consulta en cada guía los requisitos de versión. |
| Codex CLI | Registrar MCP y plugins, y revisar hooks. | [OpenAI](https://learn.chatgpt.com/docs/codex/cli) | `codex --version`. |
| NVM para Windows | Gestionar versiones de Node.js cuando haga falta. | [NVM for Windows](https://github.com/nvm-windows/nvm) | `nvm version` y `node --version`. |

## Herramientas globales

Para las skills globales instaladas mediante la CLI de Skills, busca su nombre en `npx skills@latest list -g -a codex`. Después, usa el selector de skills de Codex Desktop para comprobar que puedes invocarlas. [Guía de comprobación de skills](global/general.md#comprobar-las-skills-instaladas) · [CLI de Skills de Vercel](https://github.com/vercel-labs/skills).

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| ccusage | Mide el consumo histórico de tokens de Codex y estima su coste. | [ccusage para Codex](https://ccusage.com/guide/codex/) | [Informes diarios, mensuales y por sesión](global/ahorro-contexto.md#ccusage). |
| RTK | Reduce la salida de terminal que recibe Codex. | [RTK](https://github.com/rtk-ai/rtk) | `rtk --version` y [prueba de reescritura del hook](global/ahorro-contexto.md#verificar-rtk-en-codex-desktop). |
| Context Mode v2 (opcional) | Indexa y recupera fragmentos de salidas grandes. | [Context Mode](https://github.com/mksglu/context-mode) | `context-mode doctor` y [prueba con un log simulado](global/ahorro-contexto.md#verificar-context-mode). |
| Caveman | Acorta las respuestas mediante un hook de inicio. | [Caveman](https://github.com/JuliusBrussee/caveman) | [Prueba del hook y de la activación en Desktop](global/ahorro-contexto.md#caveman). |
| Context7 | Consulta documentación técnica mediante MCP. | [Upstash](https://github.com/upstash/context7) | [Prueba de llamadas MCP y versión de la documentación](global/documentacion-tecnica.md#verificar-context7). |
| Plugins de .NET | Hacen disponibles las skills de .NET desde tu cuenta de Codex. | [Equipo de .NET](https://github.com/dotnet/skills#codex-cli) | [Instalación y comprobación en Codex Desktop](global/dotnet.md). |
| Superpowers | Guía el diseño, la planificación y la verificación de cambios. | [Catálogo de plugins de OpenAI](https://github.com/openai/plugins/tree/main/plugins/superpowers) | [Prueba de activación en Desktop](global/planificacion.md#verificar-superpowers). |
| `find-skills` | Encuentra skills para una tarea. | [Vercel](https://github.com/vercel-labs/skills) | Busca `find-skills` en el listado global. [Guía](global/general.md#buscar-otras-skills). |
| `grill-me`, `grilling` | Ponen a prueba un plan mediante preguntas. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca ambos nombres en el listado global. [Guía](global/planificacion.md#poner-a-prueba-planes-y-decisiones). |

## Herramientas por proyecto

Desde la raíz, ejecuta `npx skills@latest list -a codex` o comprueba los archivos `SKILL.md` en `.agents/skills/`. Busca las skills en el selector de Codex Desktop. [Guía común para repositorios de código](por-proyecto/general/README.md).

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| Serena | Navega por símbolos y referencias, y ayuda con refactorizaciones localizadas. | [Serena](https://github.com/oraios/serena) | Si ya está registrada como MCP, comprueba el registro con `codex mcp list`. [Plantilla de instrucciones por repositorio](por-proyecto/general/exploracion-codigo/AGENTS.code-exploration.md). |
| GitNexus | Explora llamadas, dependencias y flujos del código. | [GitNexus](https://github.com/abhigyanpatwari/GitNexus) | **Usuario:** `gitnexus --version` y [prueba del MCP](por-proyecto/general/exploracion-codigo/exploracion-codigo.md#conectar-gitnexus-a-codex). **Repositorio:** `gitnexus status` desde su raíz. [Prueba del índice](por-proyecto/general/exploracion-codigo/exploracion-codigo.md#indexar-y-comprobar-un-repositorio). |
| `grill-with-docs`, `domain-modeling` | Aclaran decisiones y documentan el vocabulario del dominio. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca ambos nombres en el listado del repositorio. [Guía](por-proyecto/general/arquitectura.md#documentar-decisiones-de-diseño). |
| `improve-codebase-architecture`, `codebase-design` | Revisan la arquitectura y ayudan a diseñar interfaces de módulos. | [Matt Pocock](https://github.com/mattpocock/skills) | [Listado del repositorio y prueba con un módulo](por-proyecto/general/arquitectura.md#mejorar-la-arquitectura-de-código-existente). |
| `diagnosing-bugs` | Ayuda a reproducir y diagnosticar fallos. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca `diagnosing-bugs` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#diagnosticar-fallos). |
| `code-review-and-quality` | Revisa cambios antes de integrarlos. | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/code-review-and-quality) | Busca `code-review-and-quality` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#revisar-cambios-de-código). |
| `ponytail` | Ayuda a mantener los cambios de código sencillos. | [Dietrich Gebert](https://github.com/DietrichGebert/ponytail) | Busca `ponytail` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#mantener-los-cambios-de-código-sencillos). |
| `frontend-design` | Diseña e implementa interfaces web. | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | [Comprobación de las skills de frontend](por-proyecto/frontend/README.md#maquetar-y-revisar-interfaces-web). |
| `web-design-guidelines` | Revisa diseño, accesibilidad y experiencia de usuario. | [Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | [Comprobación de las skills de frontend](por-proyecto/frontend/README.md#maquetar-y-revisar-interfaces-web). |
| `angular-developer` | Ayuda a trabajar con Angular en el CMS. | [Angular](https://github.com/angular/angular/blob/main/adev/src/content/ai/agent-skills.md) | [Comprobación de la skill en el CMS](por-proyecto/angular/README.md#verificar-la-skill-de-angular). |
| SDK de .NET 10 | Compila y ejecuta proyectos .NET 10. | [Microsoft](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) | `dotnet --list-sdks` debe incluir una versión `10.0.x`. |
| Skills de `dotnet-aspnetcore`, `dotnet-data`, `dotnet-test`, `dotnet-diag` y `dotnet-nuget` | Cubren API web, datos, pruebas, diagnóstico y paquetes NuGet. | [Equipo de .NET](https://github.com/dotnet/skills) | [Comprobación de las skills elegidas](por-proyecto/dotnet/README.md). |

## Recursos pendientes

| Recurso | Para qué sirve | Fuente oficial | Estado y comprobación |
| --- | --- | --- | --- |
| `handoff` | Resume una tarea para retomarla en otro chat. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
| `retro` | Extrae mejoras de una sesión de trabajo. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
| `to-tickets` | Divide un plan en tareas verificables. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
