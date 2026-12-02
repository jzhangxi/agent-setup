# Configuración general en Windows

## Requisitos comunes

[Clona el repositorio](../../README.md#clonar-el-repositorio) desde **PowerShell normal**. Instala [Git para Windows](https://git-scm.com/install/windows) y [Node.js](https://nodejs.org/en/download) una vez y comprueba que están disponibles en PowerShell.

```powershell
git --version
node --version
npx.cmd --version
```

- El menú de `agent-setup` requiere Node.js 22.20 o posterior. [Ejecutar con un comando](../../README.md#ejecutar-con-un-comando).
- `skills@1.9.1`, la versión que usa el script por proyecto, requiere Node.js 22.20.0 o posterior. [Manifiesto de skills 1.9.1](https://github.com/vercel-labs/skills/blob/v1.9.1/package.json).
- GitNexus admite Node.js 22.18 o posterior dentro de la rama 22.x, o Node.js 24.11 o posterior. [Guía de GitNexus](../por-proyecto/general/exploracion-codigo/gitnexus.md).

## Claude Code

En **PowerShell normal**, instala Claude Code con WinGet y abre una terminal nueva para comprobar la versión. [Instalación oficial de Claude Code](https://code.claude.com/docs/en/overview).

```powershell
winget install Anthropic.ClaudeCode
claude --version
```

Añade el contenido de [AGENTS.global.md](../../AGENTS.global.md) a `~/.claude/CLAUDE.md` junto a tus instrucciones existentes. Si utilizas el plugin oficial de Codex, añade también la [restricción global de Astra y consulta los niveles de CLAUDE.md](delegacion.md#instrucciones-de-claude-code-claudemd). Los ajustes y hooks de usuario se gestionan en `~/.claude/settings.json`. [Instrucciones y ajustes de Claude Code](https://code.claude.com/docs/en/memory).

## Codex

Instala [Codex Desktop para Windows](https://learn.chatgpt.com/docs/app/windows). Para las guías con comandos `codex`, comprueba `codex --version` en PowerShell normal. Si no lo reconoce, [instala Codex CLI](https://learn.chatgpt.com/docs/codex/cli).

En Desktop, abre **Personalization → Codex instructions** y añade el contenido de [AGENTS.global.md](../../AGENTS.global.md) a las instrucciones existentes. El archivo de instrucciones de usuario de Codex es `~/.codex/AGENTS.md` de forma predeterminada. [Instrucciones de Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

## Buscar otras skills

`find-skills` ayuda a localizar skills para una tarea. Si el instalador la ofrece al instalar `grill-me`, acepta la oferta. Si todavía no está instalada y el aviso no aparece, usa el comando directo.

```powershell
npx.cmd skills@latest add vercel-labs/skills --skill find-skills -a codex claude-code -g
```

## Comprobar las skills instaladas

En **PowerShell normal**, ejecuta los comandos sin `-g` desde la raíz del proyecto. La CLI lista las skills de los directorios de cada agente.

```powershell
npx.cmd skills@latest list -a claude-code
npx.cmd skills@latest list -g -a claude-code
npx.cmd skills@latest list -a codex
npx.cmd skills@latest list -g -a codex
```

Para comprobar qué skills están disponibles, incluidas las de plugins, abre el proyecto y busca la skill con `/` en Claude Code o con `$` en Codex Desktop. En el repositorio, comprueba `.claude/skills/<nombre>/SKILL.md` para Claude Code y `.agents/skills/<nombre>/SKILL.md` para Codex.

**Prueba anterior en VS Code.** El listado inicial mostró `grill-me`, `grilling` y `find-skills` con sus orígenes. Allí funcionó `$grill-me`. De `find-skills` solo comprobamos su presencia en el listado.

## Skills de Matt Pocock pendientes de investigar

- `handoff`. Probar si su resumen permite retomar una tarea en otro chat de Codex con las decisiones, los archivos y los pasos pendientes. [Ficha de handoff](https://skills.sh/mattpocock/skills/handoff)
- `retro`. Probar si una retrospectiva de una sesión difícil detecta mejoras concretas en las instrucciones, las comprobaciones o el uso de herramientas. Usa [`writing-for-agents`](https://skills.sh/mattpocock/skills/writing-for-agents). [Ficha de retro](https://skills.sh/mattpocock/skills/retro)
- `to-tickets`. Probar si divide un plan del CMS en tareas verificables y ordenadas por dependencias. Empezar con archivos locales y configurar el repositorio con [`setup-matt-pocock-skills`](https://skills.sh/mattpocock/skills/setup-matt-pocock-skills). [Ficha de to-tickets](https://skills.sh/mattpocock/skills/to-tickets)

## Fuentes oficiales

- [CLI de skills de Vercel](https://github.com/vercel-labs/skills)
- [Ficha de find-skills](https://skills.sh/vercel-labs/skills/find-skills)
