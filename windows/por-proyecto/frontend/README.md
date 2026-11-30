# Desarrollo frontend

Instala estas skills desde **PowerShell normal** en la raíz del proyecto frontend. Los comandos omiten `-g` para instalarlas en `.agents/skills/` del proyecto.

## Maquetar y revisar interfaces web

- [frontend-design de Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) guía el diseño y la implementación de páginas y componentes web, con atención a la composición, la tipografía y el estilo visual.
- [web-design-guidelines de Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) revisa interfaces web según las pautas de Vercel sobre diseño, accesibilidad y experiencia de usuario.

```powershell
npx skills@latest add anthropics/skills --skill=frontend-design -a codex
npx skills@latest add vercel-labs/agent-skills --skill=web-design-guidelines -a codex
```

Comprueba que existen `.agents/skills/frontend-design/SKILL.md` y `.agents/skills/web-design-guidelines/SKILL.md`. Abre el proyecto en Codex Desktop y busca ambas skills en el selector de un chat nuevo.

Si vas a compartir las skills con el equipo, elige **Copy** cuando el instalador te ofrezca el método e incluye las carpetas completas en el control de versiones. Para el CMS, consulta también la [guía de Angular](../angular/README.md).
