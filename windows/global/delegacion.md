# Delegación entre Claude Code y Codex

Configuración global de usuario en Windows nativo. Claude Code puede coordinar el trabajo y delegar tareas a Codex, que también puede utilizarse de forma independiente desde Desktop o CLI. Cada agente consume su propia cuota; varias sesiones de Codex comparten la misma cuota de la cuenta.

## Requisitos

- Claude Code y Codex CLI instalados y autenticados con sus respectivas suscripciones.
- Node.js 22 o superior en PATH (requisito de Jev; el plugin oficial de Codex requiere 18.18 o superior).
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
/codex:setup
/codex:setup --disable-review-gate
```

El plugin reutiliza la instalación local de Codex. Si setup indica que falta autenticación, inicia sesión en Codex antes de continuar.

Mantén Review Gate desactivado: la revisión obligatoria al finalizar puede provocar ciclos de corrección y revisión que consumen ambas cuotas. Las revisiones puntuales siguen disponibles.

El subagente de rescate incluye instrucciones de delegación proactiva; no es necesario añadir una política global personalizada de delegación inicialmente.

## MyNameIsJev sin OpenRouter

Plugin comunitario opcional para Claude Code. En esta configuración solo interesa la monitorización y el control manual, no el clasificador externo.

```text
/plugin marketplace add bradsec/mynameisjev
/plugin install mynameisjev@mynameisjev
/reload-plugins
/mynameisjev:off
/mynameisjev:check off
/mynameisjev:statusline install
```

No configures OPENROUTER_API_KEY, no actives el clasificador ni las comprobaciones externas, y no actives la sincronización de instrucciones de Jev: este repositorio ya gestiona sus propias instrucciones. Sin OpenRouter no hay clasificación automática por dificultad; Claude sigue utilizando el plugin oficial para delegar. Los prefijos manuales de Jev pueden funcionar sin clave.

La instalación de la barra de estado guarda una copia de la configuración previa. Para restaurarla:

```text
/mynameisjev:statusline uninstall
```

Actualiza Jev manualmente con `/plugin update mynameisjev@mynameisjev`. Comprueba los comandos y la configuración efectiva de la versión instalada antes de usarlo con código de empresa.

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
2. En Claude Code, ejecuta `/codex:setup` y verifica autenticación y Review Gate desactivado.
3. Comprueba la barra de estado de Jev y que su clasificador y comprobaciones externas están desactivados.
4. Desde un repositorio de prueba, ejecuta una delegación de solo lectura y comprueba su resultado, directorio y sesión. Esta prueba consume cuota.
5. Comprueba si la sesión aparece en Desktop y si se puede retomar desde CLI.

La compatibilidad conjunta con los hooks de RTK, Caveman y Context Mode, la clasificación de sesiones en Desktop y la coordinación paralela entre repositorios quedan pendientes de prueba en Windows. No se garantiza ahorro de cuota: compáralo con ccusage y los límites reales de ambas suscripciones.

## Fuentes

- [Plugin oficial de Codex](https://github.com/openai/codex-plugin-cc)
- [Comando rescue](https://github.com/openai/codex-plugin-cc/blob/main/plugins/codex/commands/rescue.md)
- [MyNameIsJev](https://github.com/bradsec/mynameisjev)
- [Incidencia sobre historial de sesiones](https://github.com/openai/codex-plugin-cc/issues/282)
