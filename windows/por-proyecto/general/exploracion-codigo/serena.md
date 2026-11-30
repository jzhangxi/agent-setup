# Serena por repositorio

Instala Serena una vez. En **PowerShell normal**, con [uv](https://docs.astral.sh/uv/getting-started/installation/) disponible, ejecuta estos comandos.

```powershell
uv tool install -p 3.13 serena-agent
serena init
```

Configura Serena en los repositorios que necesiten navegación por símbolos. [Instalación oficial de Serena](https://oraios.github.io/serena/02-usage/010_installation.html).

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
