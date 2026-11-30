# Desarrollo frontend

Instala estas skills desde **PowerShell normal** en la raíz del proyecto frontend. Quedan en `.claude/skills/` y `.agents/skills/` del proyecto.

## Maquetar y revisar interfaces web

- [frontend-design de Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) guía el diseño y la implementación de páginas y componentes web, con atención a la composición, la tipografía y el estilo visual.
- [web-design-guidelines de Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) revisa interfaces web según las pautas de Vercel sobre diseño, accesibilidad y experiencia de usuario.

- [Impeccable](https://github.com/pbakaus/impeccable) ayuda a auditar y refinar interfaces existentes, su composición, tipografía y coherencia visual. Úsala bajo demanda.

```powershell
npx.cmd skills@latest add anthropics/skills --skill=frontend-design -a codex claude-code --copy
npx.cmd skills@latest add vercel-labs/agent-skills --skill=web-design-guidelines -a codex claude-code --copy
npx.cmd skills@latest add pbakaus/impeccable --skill=impeccable -a codex claude-code --copy
```

Esta instalación de Impeccable se limita a la skill, sin configurar hooks adicionales.

Comprueba los tres `SKILL.md` en cada directorio. Abre el proyecto y busca las tres skills con `/` en Claude Code y con `$` en Codex Desktop.

Si vas a compartir las skills con el equipo, incluye las carpetas completas en el control de versiones. Para el CMS, consulta también la [guía de Angular](../angular/README.md).
