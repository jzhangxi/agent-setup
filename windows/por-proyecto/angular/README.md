# Angular en el CMS

Para instalar de una vez las skills comunes, Angular y frontend, usa el [setup para Angular](../general/README.md#setup-para-angular-y-aspnet). Para instalar solo `angular-developer` en ambos agentes, sigue estos pasos.

Abre **PowerShell normal** en la raíz del CMS. Instala la skill en el proyecto.

```powershell
npx.cmd skills@latest add angular/skills --skill=angular-developer -a codex claude-code --copy
```

`--copy` instala archivos normales para compartirlos en TFS.

## Compartir en TFS

- Incluye `.claude/skills/angular-developer/` y `.agents/skills/angular-developer/` completas, con `SKILL.md` y los archivos de apoyo.
- Incluye `skills-lock.json` si el instalador lo generó para el proyecto.
- Añade `AGENTS.md` cuando estén listas las convenciones del CMS.
- Añade `README.md` si documentas los pasos de instalación para tus compañeros.

Si por ahora solo has instalado la skill de Angular, sube su carpeta y `skills-lock.json` si existe. Para instalar también las skills de diseño web en el CMS, sigue la [guía de frontend](../frontend/README.md).

## Verificar la skill de Angular

Abre el CMS y busca `angular-developer` con `/` en Claude Code y con `$` en Codex Desktop. Para consultar la documentación de la versión de Angular del proyecto, usa la [prueba de Context7](../../global/documentacion-tecnica.md#verificar-context7).

[Fuente oficial de skills de Angular](https://github.com/angular/angular/blob/main/adev/src/content/ai/agent-skills.md)
