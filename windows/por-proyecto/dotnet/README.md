# Skills de .NET 10 por proyecto

Selecciona las skills según el código y las tareas del proyecto. El repositorio oficial de .NET las agrupa en estos paquetes.

- `dotnet-aspnetcore` aporta skills para aplicaciones web y API.
- `dotnet-data` cubre EF Core y acceso a datos.
- `dotnet-test` ayuda con pruebas de .NET.
- `dotnet-diag` ayuda a diagnosticar fallos y rendimiento.
- `dotnet-nuget` cubre la gestión de paquetes y dependencias.

En el [catálogo oficial de .NET](https://github.com/dotnet/skills/tree/main/plugins), abre la carpeta `skills/` del paquete que necesites. Copia a `.agents/skills/` del proyecto la carpeta completa de cada skill elegida, con su `SKILL.md` y los archivos de apoyo. Por ejemplo, para trabajar con endpoints ASP.NET Core, copia `plugins/dotnet-aspnetcore/skills/dotnet-webapi/` como `.agents/skills/dotnet-webapi/`.

Abre el proyecto en Codex Desktop e inicia un chat nuevo. Comprueba que las skills elegidas aparecen en el selector. Si son para el equipo del CMS, comparte las carpetas en TFS y documenta su origen en el `README.md` del proyecto.

Para consultar documentación técnica de las bibliotecas del proyecto, usa [Context7](../../global/documentacion-tecnica.md).

[Fuente oficial de skills y plugins de .NET](https://github.com/dotnet/skills/)

[Ubicación de las skills de repositorio en Codex](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)
