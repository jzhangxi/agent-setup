# Índice de herramientas para Claude Code y Codex

Consulta qué cubren las guías, dónde encontrar cada recurso y cómo comprobar su disponibilidad. Ejecuta los bloques PowerShell en la terminal. Los comandos que empiezan con `/` se ejecutan dentro del cliente indicado.

## Requisitos

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| Git para Windows | Clonar repositorios y consultar su historial. | [Git](https://git-scm.com/install/windows) | `git --version`. |
| Node.js, npm y npx | Ejecutar instaladores de skills y herramientas como GitNexus. | [Node.js](https://nodejs.org/en/download) | `node --version`, `npm.cmd --version` y `npx.cmd --version`. Consulta en cada guía los requisitos de versión. |
| Claude Code | Cliente para trabajar con el proyecto desde la terminal. | [Anthropic](https://code.claude.com/docs/en/overview) | `claude --version` y [primeros pasos en Windows](global/general.md#claude-code). |
| Codex Desktop | Cliente de trabajo de Codex en Windows. | [OpenAI](https://learn.chatgpt.com/docs/app/windows) | Abre un proyecto e inicia un chat. [Configuración](global/general.md#codex). |
| Codex CLI | Registrar MCP y plugins, y revisar hooks. | [OpenAI](https://learn.chatgpt.com/docs/codex/cli) | `codex --version`. |
| NVM para Windows | Gestionar versiones de Node.js cuando haga falta. | [NVM for Windows](https://github.com/nvm-windows/nvm) | `nvm version` y `node --version`. |

## Herramientas globales

Para las skills globales, usa el listado de usuario y después el selector del cliente correspondiente. [Guía de comprobación de skills](global/general.md#comprobar-las-skills-instaladas) · [CLI de Skills de Vercel](https://github.com/vercel-labs/skills).

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| ccusage | Mide el consumo histórico de tokens y estima su coste. | [ccusage](https://ccusage.com/guide/getting-started) | [Informes de Claude Code y Codex](global/ahorro-contexto.md#ccusage). |
| RTK | Reduce la salida de los comandos de terminal. | [RTK](https://github.com/rtk-ai/rtk) | `rtk --version` y prueba del hook en [Claude Code](global/ahorro-contexto.md#hook-de-claude-code) o [Codex](global/ahorro-contexto.md#verificar-rtk-en-codex-desktop). |
| Context Mode v2 (opcional) | Indexa y recupera fragmentos de salidas grandes. | [Context Mode](https://github.com/mksglu/context-mode) | `context-mode doctor` y [prueba con un log simulado](global/ahorro-contexto.md#verificar-context-mode). |
| Caveman | Acorta las respuestas según el modo configurado. | [Caveman](https://github.com/JuliusBrussee/caveman) | [Instalación y activación por cliente](global/ahorro-contexto.md#caveman). |
| Context7 | Consulta documentación técnica mediante MCP. | [Upstash](https://github.com/upstash/context7) | [Prueba de llamadas MCP y versión de la documentación](global/documentacion-tecnica.md#verificar-context7). |
| Plugins de .NET | Hacen disponibles las skills de .NET por usuario en el cliente donde se instalen. | [Equipo de .NET](https://github.com/dotnet/skills) | [Instalación y comprobación por cliente](global/dotnet.md). |
| Superpowers | Guía el diseño, la planificación y la verificación de cambios. | [Superpowers](https://github.com/obra/superpowers) | [Prueba de activación por cliente](global/planificacion.md#verificar-superpowers). |
| `find-skills` | Encuentra skills para una tarea. | [Vercel](https://github.com/vercel-labs/skills) | Busca `find-skills` en el listado global. [Guía](global/general.md#buscar-otras-skills). |
| `grill-me`, `grilling` | Ponen a prueba un plan mediante preguntas. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca ambos nombres en el listado global. [Guía](global/planificacion.md#poner-a-prueba-planes-y-decisiones). |
| Plugin oficial de Codex para Claude Code | Delega implementación, investigación y revisión a Codex. | [OpenAI](https://github.com/openai/codex-plugin-cc) | [Instalación y prueba](global/delegacion.md#plugin-oficial-de-codex). |
| MyNameIsJev (opcional) | Monitoriza cuotas y facilita la selección manual de modelos sin OpenRouter. | [MyNameIsJev](https://github.com/bradsec/mynameisjev) | [Configuración y barra de estado](global/delegacion.md#mynameisjev-sin-openrouter). |

## Herramientas por proyecto

Desde la raíz, comprueba `.claude/skills/` para Claude Code y `.agents/skills/` para Codex, o usa los [listados por cliente](global/general.md#comprobar-las-skills-instaladas). [Guía común para repositorios de código](por-proyecto/general/README.md).

| Recurso | Para qué sirve | Fuente oficial | Comprobación |
| --- | --- | --- | --- |
| Serena | Navega por símbolos y referencias, y ayuda con refactorizaciones localizadas. | [Serena](https://github.com/oraios/serena) | [Registro MCP y prueba por cliente](por-proyecto/general/exploracion-codigo/serena.md). |
| GitNexus | Explora llamadas, dependencias y flujos del código. | [GitNexus](https://github.com/abhigyanpatwari/GitNexus) | `gitnexus --version`, `gitnexus status` desde la raíz del proyecto y [prueba del MCP por cliente](por-proyecto/general/exploracion-codigo/exploracion-codigo.md#conectar-gitnexus-al-cliente). |
| `grill-with-docs`, `domain-modeling` | Aclaran decisiones y documentan el vocabulario del dominio. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca ambos nombres en el listado del repositorio. [Guía](por-proyecto/general/arquitectura.md#documentar-decisiones-de-diseño). |
| `improve-codebase-architecture`, `codebase-design` | Revisan la arquitectura y ayudan a diseñar interfaces de módulos. | [Matt Pocock](https://github.com/mattpocock/skills) | [Listado del repositorio y prueba con un módulo](por-proyecto/general/arquitectura.md#mejorar-la-arquitectura-de-código-existente). |
| `diagnosing-bugs` | Ayuda a reproducir y diagnosticar fallos. | [Matt Pocock](https://github.com/mattpocock/skills) | Busca `diagnosing-bugs` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#diagnosticar-fallos). |
| `code-review-and-quality` | Revisa cambios antes de integrarlos. | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/code-review-and-quality) | Busca `code-review-and-quality` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#revisar-cambios-de-código). |
| `security-audit` | Audita la seguridad del código y ayuda a detectar vulnerabilidades bajo demanda. | [Cloudflare](https://github.com/cloudflare/security-audit-skill) | [Instalación y comprobación](por-proyecto/general/calidad.md#auditar-la-seguridad). |
| `ponytail` | Ayuda a mantener los cambios de código sencillos. | [Dietrich Gebert](https://github.com/DietrichGebert/ponytail) | Busca `ponytail` en el listado del repositorio. [Guía](por-proyecto/general/calidad.md#mantener-los-cambios-de-código-sencillos). |
| `frontend-design` | Diseña e implementa interfaces web. | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | [Comprobación de las skills de frontend](por-proyecto/frontend/README.md#maquetar-y-revisar-interfaces-web). |
| `web-design-guidelines` | Revisa diseño, accesibilidad y experiencia de usuario. | [Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | [Comprobación de las skills de frontend](por-proyecto/frontend/README.md#maquetar-y-revisar-interfaces-web). |
| `impeccable` | Audita y refina el diseño visual de interfaces web. | [Impeccable](https://github.com/pbakaus/impeccable) | [Comprobación de las skills de frontend](por-proyecto/frontend/README.md#maquetar-y-revisar-interfaces-web). |
| `angular-developer` | Ayuda a trabajar con Angular en el CMS. | [Angular](https://github.com/angular/angular/blob/main/adev/src/content/ai/agent-skills.md) | [Comprobación de la skill en el CMS](por-proyecto/angular/README.md#verificar-la-skill-de-angular). |
| SDK de .NET 10 | Compila y ejecuta proyectos .NET 10. | [Microsoft](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) | `dotnet --list-sdks` debe incluir una versión `10.0.x`. |
| Skills de `dotnet-aspnetcore`, `dotnet-data`, `dotnet-test`, `dotnet-diag` y `dotnet-nuget` | Cubren API web, datos, pruebas, diagnóstico y paquetes NuGet. | [Equipo de .NET](https://github.com/dotnet/skills) | [Comprobación de las skills elegidas](por-proyecto/dotnet/README.md). |

## Recursos pendientes

| Recurso | Para qué sirve | Fuente oficial | Estado y comprobación |
| --- | --- | --- | --- |
| `handoff` | Resume una tarea para retomarla en otro chat. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
| `retro` | Extrae mejoras de una sesión de trabajo. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
| `to-tickets` | Divide un plan en tareas verificables. | [Matt Pocock](https://github.com/mattpocock/skills) | Pendiente de investigar. [Prueba propuesta](global/general.md#skills-de-matt-pocock-pendientes-de-investigar). |
