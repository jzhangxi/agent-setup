# Plugins de .NET para Claude Code y Codex

Un plugin de .NET reúne skills para los proyectos que abras en ese cliente. Por ejemplo, `dotnet-aspnetcore` incluye una skill para trabajar con endpoints. Instala los plugins por usuario en los clientes que los necesiten.

## Instalar los plugins

### Claude Code

En **PowerShell normal**, registra el catálogo e instala el plugin base para el usuario.

```powershell
claude plugin marketplace add dotnet/skills
claude plugin install dotnet@dotnet-agent-skills --scope user
```

Instala los plugins adicionales que uses.

```powershell
claude plugin install dotnet-aspnetcore@dotnet-agent-skills --scope user
claude plugin install dotnet-data@dotnet-agent-skills --scope user
claude plugin install dotnet-test@dotnet-agent-skills --scope user
claude plugin install dotnet-diag@dotnet-agent-skills --scope user
claude plugin install dotnet-nuget@dotnet-agent-skills --scope user
```

Abre un proyecto .NET en Claude Code. Comprueba el estado en `/plugin` y busca las skills con `/`. La comprobación interactiva en Windows queda pendiente.

### Codex

En **PowerShell normal**, registra el catálogo e instala el plugin base.

```powershell
codex plugin marketplace add dotnet/skills
codex plugin add dotnet@dotnet-agent-skills
```

Instala los plugins adicionales que uses.

```powershell
codex plugin add dotnet-aspnetcore@dotnet-agent-skills
codex plugin add dotnet-data@dotnet-agent-skills
codex plugin add dotnet-test@dotnet-agent-skills
codex plugin add dotnet-diag@dotnet-agent-skills
codex plugin add dotnet-nuget@dotnet-agent-skills
```

El validador de Codex lee las entradas de `dotnet-agent-skills` en `~/.codex/config.toml`. Si un plugin opcional no figura como habilitado, muestra un aviso y remite a **Plugins** en Codex Desktop para comprobar su estado en la app.

## Verificar en Codex Desktop

Comprueba que los plugins elegidos están habilitados en **Plugins**. Abre un proyecto .NET, inicia un chat nuevo y escribe `$` para buscar sus skills.

Las [skills por proyecto](../por-proyecto/dotnet/README.md) son otra forma de distribuir skills concretas junto con el código.

[Instalación oficial de los plugins de .NET](https://github.com/dotnet/skills#installation).
