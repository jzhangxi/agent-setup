# Plugins de .NET para Codex Desktop

Un plugin de .NET reúne skills que Codex puede usar en tus proyectos. Por ejemplo, el plugin `dotnet-aspnetcore` incluye una skill para trabajar con endpoints. Al instalar el plugin en tu cuenta, Codex ya dispone de las skills incluidas.

## Instalar los plugins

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

Si ya instalaste los plugins desde **Plugins** en Codex Desktop, compruébalos directamente en la app.

## Verificar en Codex Desktop

Comprueba que los plugins elegidos están habilitados en **Plugins**. Abre un proyecto .NET, inicia un chat nuevo y escribe `$` para buscar sus skills.

Las [skills por proyecto](../por-proyecto/dotnet/README.md) son otra forma de distribuir skills concretas junto con el código.

[Instalación oficial de los plugins de .NET para Codex](https://github.com/dotnet/skills#codex-cli).
