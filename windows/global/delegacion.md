# Delegación entre Claude Code y Codex

Configuración global de usuario en Windows nativo. Claude Code puede coordinar el trabajo y delegar tareas a Codex, que también puede utilizarse de forma independiente desde Desktop o CLI. Cada agente consume su propia cuota; varias sesiones de Codex comparten la misma cuota de la cuenta.

## Requisitos

- Claude Code y Codex CLI instalados y autenticados con sus respectivas suscripciones.
- Node.js 18.18 o superior en PATH (requisito del plugin oficial de Codex).
- Configuración compartida de herramientas según las demás guías de este repositorio.

Comprueba desde PowerShell:

```powershell
claude --version
codex --version
node --version
codex login status
```

Utiliza únicamente proveedores autorizados para el código del trabajo.

## Plugin oficial de Codex

Instala en Claude Code, en el ámbito de usuario. Los siguientes comandos se ejecutan dentro de Claude Code, no en PowerShell.

```text
/plugin marketplace add openai/codex-plugin-cc
/plugin install codex@openai-codex
/reload-plugins
```

El plugin reutiliza la instalación local de Codex. Review Gate se guarda por workspace. Abre Claude Code desde la raíz de cada repositorio y ejecuta `/codex:setup`. Si indica que falta autenticación, inicia sesión en Codex antes de continuar.

Si Review Gate está activado en ese repositorio, ejecuta `/codex:setup --disable-review-gate` desde esa raíz. La revisión obligatoria al finalizar puede provocar ciclos de corrección y revisión que consumen ambas cuotas. Las revisiones puntuales siguen disponibles.

El subagente de rescate incluye instrucciones de delegación proactiva. El plugin oficial no equilibra automáticamente el consumo de las dos suscripciones; por ahora, la decisión de delegar se basa en la tarea y en las instrucciones del usuario.

## Instrucciones de Claude Code (CLAUDE.md)

### Nivel global

En `~/.claude/CLAUDE.md` (en Windows, `$HOME\.claude\CLAUDE.md`), conserva el contenido de [AGENTS.global.md](../../AGENTS.global.md) y añade este bloque si utilizas la delegación a Codex. No sustituyas otras instrucciones globales existentes.

```markdown
## Codex model restriction

Never select or invoke GPT Astra without explicit user authorization,
regardless of task complexity, available quota or plugin recommendations.

Ensure the default model and any fallback comply with this restriction.
```

Este bloque instruye a Claude Code cuando delega en Codex. Si quieres aplicar la misma regla en sesiones directas de Codex, copia el bloque a `~/.codex/AGENTS.md`. Comprueba que el modelo predeterminado de Codex y las alternativas que uses respetan la restricción.

### Nivel de proyecto

En la raíz de cada repositorio (Angular y ASP.NET por separado), crea o conserva un `CLAUDE.md` con esta importación:

```markdown
@AGENTS.md
```

Las convenciones técnicas, los límites del proyecto y las reglas de control de versiones (Git local y TFVC cuando corresponda) pertenecen a su `AGENTS.md`. El [script de setup por proyecto](../por-proyecto/setup-proyecto.ps1) crea estos archivos si faltan y conserva las instrucciones existentes.

### Nivel de workspace superior (pendiente)

No instales este archivo todavía en el entorno TFVC: la coordinación multirrepositorio no está verificada y las ramas de TFVC se gestionan por separado. Mientras tanto, abre Claude Code desde la raíz de cada repositorio.

Plantilla para un futuro directorio común (adapta las rutas a los nombres reales):

```markdown
# Full-stack workspace

- Frontend/: Angular repository.
- Backend/: ASP.NET repository.

Maintain a full-stack understanding of the system.

When delegating implementation to Codex:

- Use separate Codex sessions for frontend and backend.
- Start each session from its corresponding repository root.
- Respect repository-specific AGENTS.md instructions and skills.
- Restrict modifications to the assigned repository.
- Run independent implementations in parallel when possible.
- Coordinate and validate cross-repository integration.

Follow the official OpenAI Codex plugin for delegation and execution.
```

La plantilla expresa los límites deseados, pero no garantiza el aislamiento de las sesiones. Consulta las limitaciones en [Coordinación de varios repositorios](#coordinación-de-varios-repositorios).

No añadas todavía reglas de reparto de cuotas: el hook local de cuotas está pendiente de desarrollo y validación.

## Sesiones y revisiones

| Comando en Claude Code | Uso |
| --- | --- |
| `/codex:rescue --fresh <tarea>` | Nueva sesión de investigación o implementación. |
| `/codex:rescue --resume <tarea>` | Continuar una delegación anterior. |
| `/codex:rescue --background <tarea>` | Ejecutar una delegación en segundo plano. |
| `/codex:status` | Consultar tareas. |
| `/codex:result` | Recuperar resultados e identificadores de sesión. |
| `/codex:cancel` | Cancelar una tarea. |
| `/codex:review` | Revisar cambios sin editarlos. |
| `/codex:adversarial-review <enfoque>` | Cuestionar decisiones o riesgos concretos. |
| `/codex:transfer` | Transferir la conversación a Codex. |

Desde PowerShell, se puede retomar una sesión persistente con:

```powershell
codex resume <session-id>
```

Sustituye el marcador por el identificador obtenido en status o result. Las sesiones delegadas pueden aparecer en el historial local de Desktop; no es necesario abrir un chat manual por cada tarea. Su agrupación en Desktop depende del directorio de trabajo y de la versión del cliente; no está verificada en esta instalación.

## Coordinación de varios repositorios

Para una funcionalidad Angular + ASP.NET, Claude puede trabajar desde una carpeta superior y coordinar dos sesiones de Codex, una por repositorio. Mantén las instrucciones y skills técnicas en cada proyecto y, si hace falta, un CLAUDE.md superior que defina exclusivamente los límites de los repositorios, contratos API y coordinación.

No repitas la planificación aprobada ni las revisiones sin necesidad. Delega en paralelo solo tareas independientes, evita escrituras simultáneas sobre los mismos archivos o índices y valida la integración al terminar.

El comando rescue documentado no ofrece un parámetro --cwd; no presupongas que indicar una ruta en el prompt aísla la sesión. Hasta verificar la delegación multirrepositorio, inicia Claude desde la raíz del repositorio correspondiente. Para ejecución independiente, Codex CLI permite seleccionar el directorio con -C.

## Verificación

1. Comprueba los plugins instalados con `claude plugin list` desde PowerShell.
2. Desde la raíz de cada repositorio, ejecuta `/codex:setup` en Claude Code y verifica la autenticación y que Review Gate esté desactivado.
3. Desde un repositorio de prueba, ejecuta una delegación de solo lectura y comprueba su resultado, directorio y sesión. Esta prueba consume cuota.
4. Comprueba si la sesión aparece en Desktop y si se puede retomar desde CLI.

La compatibilidad conjunta con los hooks de RTK, Caveman y Context Mode, la clasificación de sesiones en Desktop y la coordinación paralela entre repositorios quedan pendientes de prueba en Windows. No se garantiza ahorro de cuota: compáralo con ccusage y los límites reales de ambas suscripciones.

## Fuentes

- [Plugin oficial de Codex](https://github.com/openai/codex-plugin-cc)
- [Comando rescue](https://github.com/openai/codex-plugin-cc/blob/main/plugins/codex/commands/rescue.md)
- [Incidencia sobre historial de sesiones](https://github.com/openai/codex-plugin-cc/issues/282)
