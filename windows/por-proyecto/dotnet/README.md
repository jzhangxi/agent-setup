# Skills de .NET 10 por proyecto

Si ya usas los plugins de .NET en Codex Desktop, sus skills están disponibles desde tu cuenta. Consulta la [guía de instalación de plugins](../../global/dotnet.md). Sigue los pasos de esta página si quieres guardar skills concretas junto con el código del proyecto.

## Qué copiar y dónde

Descarga o clona el [repositorio oficial de .NET](https://github.com/dotnet/skills/). Copia la **carpeta completa** de cada skill que necesites, incluida su `SKILL.md` y sus archivos de apoyo. Las rutas de destino parten de la raíz de tu repositorio .NET.

| Tarea | Carpeta de origen en `dotnet/skills` | Destino en tu repositorio |
| --- | --- | --- |
| Crear o modificar endpoints ASP.NET Core | [`plugins/dotnet-aspnetcore/skills/dotnet-webapi/`](https://github.com/dotnet/skills/tree/main/plugins/dotnet-aspnetcore/skills/dotnet-webapi) | `.agents/skills/dotnet-webapi/` |
| Revisar y optimizar consultas de EF Core | [`plugins/dotnet-data/skills/optimizing-ef-core-queries/`](https://github.com/dotnet/skills/tree/main/plugins/dotnet-data/skills/optimizing-ef-core-queries) | `.agents/skills/optimizing-ef-core-queries/` |
| Ejecutar pruebas de .NET | [`plugins/dotnet-test/skills/run-tests/`](https://github.com/dotnet/skills/tree/main/plugins/dotnet-test/skills/run-tests) | `.agents/skills/run-tests/` |
| Capturar trazas de rendimiento | [`plugins/dotnet-diag/skills/dotnet-trace-collect/`](https://github.com/dotnet/skills/tree/main/plugins/dotnet-diag/skills/dotnet-trace-collect) | `.agents/skills/dotnet-trace-collect/` |
| Migrar a la gestión centralizada de versiones de NuGet | [`plugins/dotnet-nuget/skills/convert-to-cpm/`](https://github.com/dotnet/skills/tree/main/plugins/dotnet-nuget/skills/convert-to-cpm) | `.agents/skills/convert-to-cpm/` |

Por ejemplo, tras copiar la primera carpeta, debe existir `.agents/skills/dotnet-webapi/SKILL.md` en tu repositorio. Abre ese repositorio en Codex Desktop y escribe `$` en un chat nuevo para buscar las skills que añadiste. Si son para el equipo del CMS, comparte las carpetas en TFS y documenta su origen en el `README.md` del proyecto.

Para consultar documentación técnica de las bibliotecas del proyecto, usa [Context7](../../global/documentacion-tecnica.md).

[Fuente oficial de skills y plugins de .NET](https://github.com/dotnet/skills/)

[Ubicación de las skills de repositorio en Codex](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
