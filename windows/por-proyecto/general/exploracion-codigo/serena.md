# Serena por repositorio

Instala Serena una vez. En **PowerShell normal**, con [uv](https://docs.astral.sh/uv/getting-started/installation/) disponible, ejecuta estos comandos.

```powershell
uv tool install -p 3.13 serena-agent
serena init
```

Configura Serena en los repositorios que necesiten navegación por símbolos. [Instalación oficial de Serena](https://oraios.github.io/serena/02-usage/010_installation.html).

## Inicializar cada proyecto

Desde PowerShell, en la raíz de cada repositorio Angular o ASP.NET:

```powershell
serena project create --index
serena project health-check
```

El primer comando genera `.serena/project.yml`, detecta los lenguajes y realiza la indexación inicial del backend LSP. Comprueba los lenguajes detectados (TypeScript para Angular, C# para ASP.NET), las carpetas de trabajo y las exclusiones. Si ya existe la configuración, conserva el YAML y utiliza `serena project index` cuando necesites precalentar o reconstruir el índice. La creación también puede ocurrir implícitamente al activar un proyecto; el indexado explícito es opcional, útil en proyectos grandes. Con el backend JetBrains, el IDE se ocupa del índice.

## Activación y onboarding

Crear/indexar no equivale a activar el proyecto en el MCP ni a completar el onboarding. Abre una sesión nueva en la raíz, verifica qué proyecto está activo y pide que compruebe el onboarding y lo complete si falta. Por defecto Serena conserva memorias del proyecto en `.serena/memories/`; revisa las memorias iniciales antes de reutilizarlas. El onboarding puede consumir contexto del agente y no es necesario repetirlo en cada sesión. No dupliques en memorias todas las instrucciones de AGENTS.md.

## Instrucciones y skills: auditoría

Serena no necesita instalar una colección externa de skills para su flujo estándar. Sus herramientas MCP y sus contextos nativos `claude-code` y `codex` proporcionan instrucciones sobre navegación y edición simbólica. El contexto Claude Code prioriza explícitamente las herramientas semánticas y restringe las lecturas/ediciones nativas de código; el contexto Codex también favorece la búsqueda por símbolos, pero excluye determinadas operaciones básicas que aporta el cliente. Por eso las instrucciones compartidas deben complementar, no contradecir, el contexto activo.

| Funcionalidad | Cuándo usarla |
| --- | --- |
| Vista de símbolos y búsqueda semántica | Localizar clases, interfaces y métodos sin leer archivos enteros. |
| Referencias | Identificar usos concretos de un símbolo. |
| Lectura y edición simbólica | Cambios acotados dentro de clases y métodos; usar las herramientas realmente expuestas por cada contexto. |
| Memorias | Convenciones y conocimiento duradero del proyecto, sin duplicar AGENTS.md. |
| Modos y contextos | Configurar las capacidades e instrucciones nativas; no son Agent Skills. |

La [plantilla compartida](AGENTS.code-exploration.md) indica cuándo usar Serena frente a GitNexus. No instales hooks adicionales de Serena inicialmente. La guía oficial sí ofrece hooks opcionales de activación, recordatorio y protección en modo plan para Codex; valora el de activación solo si la activación manual en Desktop resulta insuficiente.

## Actualización del índice

Según Serena, el índice LSP se actualiza durante el uso normal al cambiar archivos; no requiere una terminal con watch. Si una búsqueda devuelve información incorrecta tras cambios externos o de TFVC, comprueba el proyecto activo y ejecuta `serena project health-check`; si es necesario reinicia el servidor o reindexa con `serena project index`. No reconstruyas el índice tras cada modificación.

## Claude Code

En **PowerShell normal**, desde la raíz del repositorio, registra Serena para tu usuario en ese proyecto.

```powershell
claude mcp add --scope local serena -- serena start-mcp-server --context claude-code --project (Get-Location).Path
```

Abre Claude Code en el repositorio, comprueba la conexión con `/mcp` y pide que busque las referencias de un símbolo conocido. La prueba en Windows queda pendiente.

## Codex

En la raíz de un proyecto de confianza, añade este bloque al archivo `.codex/config.toml` del repositorio. Conserva los ajustes que ya existan.

```toml
[mcp_servers.serena]
startup_timeout_sec = 15
command = "serena"
args = ["start-mcp-server", "--project-from-cwd", "--context=codex"]
```

Comprueba la conexión con `/mcp` en Codex CLI. En Codex Desktop, abre el repositorio, pide que lo active como proyecto de Serena y que busque las referencias de un símbolo conocido. La prueba interactiva queda pendiente.

[Configuración oficial de clientes de Serena](https://oraios.github.io/serena/02-usage/030_clients.html) · [Ámbito de la configuración de Codex](https://learn.chatgpt.com/docs/config-file/config-basic).

## Evitar la apertura automática del dashboard

En PowerShell:

```powershell
notepad "$HOME\.serena\serena_config.yml"
```

Conserva el resto de ajustes y configura:

```yaml
web_dashboard: true
web_dashboard_open_on_launch: false
gui_log_window: false
```

Reinicia los clientes. El dashboard seguirá disponible en su puerto local (habitualmente 24282, puede variar). La configuración es global de usuario.

## Fuentes y alcance de la validación

- [Flujo de proyecto e indexación](https://oraios.github.io/serena/02-usage/040_workflow.html).
- [Memorias y onboarding](https://oraios.github.io/serena/02-usage/045_memories.html).
- [Configuración de clientes y hooks](https://oraios.github.io/serena/02-usage/030_clients.html).
- [Contexto Claude Code](https://github.com/oraios/serena/blob/46f5dca7a0847be965bee988b4efa3ca14cedb3b/src/serena/resources/config/contexts/claude-code.yml) y [contexto Codex](https://github.com/oraios/serena/blob/46f5dca7a0847be965bee988b4efa3ca14cedb3b/src/serena/resources/config/contexts/codex.yml).
- [Dashboard](https://oraios.github.io/serena/02-usage/060_dashboard.html).

Revisión estática de documentación y código; la instalación, indexación y coexistencia con GitNexus en Windows siguen pendientes de prueba.
