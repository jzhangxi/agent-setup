# Exploración de código por repositorio

Instala las CLI una vez por usuario y registra ambos MCP exclusivamente en cada proyecto que los necesite. Las dos guías siguen la misma secuencia: instalación global (una vez), inicialización por repositorio, registro local Claude Code, configuración Codex, comprobación y mantenimiento. Ejecuta primero el [setup por proyecto](../../setup-proyecto.ps1) para preparar los archivos de instrucciones y directorios de skills.

- [Serena: instalación, inicialización, onboarding, MCP y mantenimiento](serena.md).
- [GitNexus: instalación, índice, seis skills estándar, MCP y embeddings opcionales](gitnexus.md).

Añade una sola vez el contenido de [AGENTS.code-exploration.md](AGENTS.code-exploration.md) al `AGENTS.md` del proyecto. Mantén `CLAUDE.md` importando ese archivo. GitNexus puede instalar sus skills sin reescribir los archivos de instrucciones con `analyze --skip-agents-md`; Serena usa instrucciones nativas del MCP. No instalamos hooks adicionales de estas dos herramientas por defecto.

| Necesidad | Herramienta |
| --- | --- |
| Nombre de archivo o texto literal | Búsqueda nativa y RTK cuando proceda, respetando el contexto Serena activo. |
| Símbolos, referencias, edición localizada | Serena. |
| Arquitectura, dependencias, trazas e impacto transversal | GitNexus. |
| Cambio que afecta varios módulos | GitNexus para delimitar; Serena para inspeccionar o editar con precisión. |

Mantén un índice por checkout, comprueba que corresponde al proyecto abierto y evita consultas duplicadas. Para GitNexus, utiliza `gitnexus analyze --watch` en una terminal independiente por checkout durante el desarrollo; Serena mantiene su índice LSP sin watcher externo. No lances actualizaciones manuales de GitNexus mientras watch esté activo. En TFVC, Git se usa solo localmente, sin configurar remotos ni subir cambios con Git. Los índices, cachés y memorias no deben añadirse indiscriminadamente al control de versiones.
