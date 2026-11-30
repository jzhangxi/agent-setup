# codex-setup

Este repositorio documenta cómo preparo y uso Codex Desktop en Windows nativo. Las guías cubren la configuración de mi cuenta y las herramientas que añado a proyectos concretos. Uso PowerShell y Codex CLI para los pasos de instalación o diagnóstico que los requieren, y compruebo el uso diario desde Desktop.

Consulta el [Índice de herramientas, fuentes oficiales y comprobaciones](windows/indice.md) para ver qué recursos cubre el repositorio y cómo comprobar su disponibilidad.

## Clonar el repositorio

Clona el repositorio desde PowerShell con Git instalado.

```powershell
git clone https://github.com/jzhangxi/codex-setup.git
cd codex-setup
```

## Configurar un PC nuevo

1. Aplica la [configuración general](windows/global/general.md) en Codex Desktop y comprueba los requisitos comunes.
2. [Instala y verifica RTK](windows/global/ahorro-contexto.md#rtk) en ese PC.
3. [Instala y verifica Caveman](windows/global/ahorro-contexto.md#caveman) para tu usuario de Codex.
4. Abre el proyecto en Codex Desktop y añade las herramientas que requiera su tecnología o su flujo de trabajo.

## Herramientas globales

Configúralas una vez en el equipo o en tu cuenta de Windows, según indique cada guía. Sirven para trabajar en distintos proyectos.

- [Configuración general](windows/global/general.md)
- [Planificación y decisiones](windows/global/planificacion.md)
- [Documentación técnica con Context7](windows/global/documentacion-tecnica.md)
- [Instalación de plugins de .NET](windows/global/dotnet.md)
- [Medición del consumo con ccusage y ahorro de contexto](windows/global/ahorro-contexto.md)

## Herramientas por proyecto

Instala las skills específicas en `.agents/skills/` del proyecto y guarda sus convenciones en el `AGENTS.md` correspondiente. Comparte esos archivos en el repositorio del proyecto cuando el equipo los necesite.

- [Herramientas comunes para repositorios de código](windows/por-proyecto/general/README.md) para explorar código, revisar arquitectura, depurar y comprobar cambios.
- [Diseño y revisión frontend](windows/por-proyecto/frontend/README.md) para proyectos con interfaz web.
- [Angular en el CMS](windows/por-proyecto/angular/README.md) para instalar y compartir la skill de Angular.
- [Skills de .NET 10](windows/por-proyecto/dotnet/README.md) para proyectos .NET y según las necesidades de cada uno.

## Versiones y archivos locales

El repositorio guarda las instrucciones, los comandos y el script. Los binarios, las credenciales, el historial y la configuración local generada, como `hooks.json`, quedan fuera del repositorio.

`skills@latest` y la última versión estable de RTK pueden cambiar. Puedes repetir el procedimiento aunque las versiones instaladas varíen.
