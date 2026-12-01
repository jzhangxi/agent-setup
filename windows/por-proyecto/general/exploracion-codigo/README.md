# Exploración de código por repositorio

Instala las CLI una vez por usuario. Usa `-Serena`, `-GitNexus` o ambos con el [setup por proyecto](../../setup-proyecto.ps1) para inicializar los índices que falten y registrar los MCP en Claude Code con ámbito local. Si falta una CLI en PATH, el script avisa y continúa. Revisa primero el plan con `-SoloPlan` o `-WhatIf`. Configura Codex mediante la guía de cada herramienta.

- [Serena: instalación, inicialización, onboarding, MCP y mantenimiento](serena.md).
- [GitNexus: instalación, índice, seis skills estándar, MCP y embeddings opcionales](gitnexus.md).

Con cualquiera de estos interruptores, el script añade una sola vez la [plantilla de exploración](AGENTS.code-exploration.md) a `AGENTS.md` y excluye `.serena/cache/`, `.serena/project.local.yml` y `.gitnexus/` en `.gitignore`. Mantiene `CLAUDE.md` importando `AGENTS.md`. GitNexus usa `analyze --skip-agents-md` para conservar las instrucciones del proyecto. Serena usa las instrucciones nativas del MCP.

| Necesidad | Herramienta |
| --- | --- |
| Nombre de archivo o texto literal | Búsqueda nativa y RTK cuando proceda, respetando el contexto Serena activo. |
| Símbolos, referencias, edición localizada | Serena. |
| Arquitectura, dependencias, trazas e impacto transversal | GitNexus. |
| Cambio que afecta varios módulos | GitNexus para delimitar; Serena para inspeccionar o editar con precisión. |

Mantén un índice por checkout, comprueba que corresponde al proyecto abierto y evita consultas duplicadas. Para GitNexus, utiliza `gitnexus analyze --watch` en una terminal independiente por checkout durante el desarrollo. Serena mantiene su índice LSP sin watcher externo. El setup omite el análisis inicial de GitNexus si detecta un watcher en el equipo o si no puede determinar su estado. En TFVC, Git se usa solo localmente, sin configurar remotos ni subir cambios con Git. Los índices, cachés y memorias no deben añadirse indiscriminadamente al control de versiones.
