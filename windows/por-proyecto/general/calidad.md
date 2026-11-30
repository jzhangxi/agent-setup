# Depuración, calidad y mantenimiento

Instala las skills que necesites desde **PowerShell normal** en la raíz del repositorio. Los comandos las añaden al proyecto.

## Revisar cambios de código

`code-review-and-quality` revisa la corrección, legibilidad, arquitectura, seguridad y rendimiento de un cambio antes de integrarlo.

```powershell
npx.cmd skills@latest add addyosmani/agent-skills --skill=code-review-and-quality -a codex claude-code --copy
```

## Auditar la seguridad

`security-audit` de Cloudflare ayuda a detectar vulnerabilidades y revisar controles de seguridad. Instálala tanto en Angular como en ASP.NET y úsala bajo demanda en repositorios autorizados; no sustituye las pruebas ni una auditoría profesional.

```powershell
npx.cmd skills@latest add cloudflare/security-audit-skill --skill=security-audit -a codex claude-code --copy
```

Comprueba `security-audit/SKILL.md` en `.agents/skills/` y `.claude/skills/` y su disponibilidad en ambos clientes.

## Diagnosticar fallos

`diagnosing-bugs` guía la reproducción de fallos y regresiones, la búsqueda de su causa y la comprobación de la corrección.

```powershell
npx.cmd skills@latest add mattpocock/skills --skill diagnosing-bugs -a codex claude-code --copy
```

## Mantener los cambios de código sencillos

`ponytail` busca el cambio más pequeño que resuelva por completo la tarea y evita añadir código o abstracciones innecesarias.

```powershell
npx.cmd skills@latest add DietrichGebert/ponytail --skill=ponytail -a codex claude-code --copy
```

Comprueba las skills en el [listado del repositorio y en cada cliente](../../global/general.md#comprobar-las-skills-instaladas).

## Fuentes oficiales

- [Skill de revisión de código de Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/code-review-and-quality)
- [Repositorio de skills de Matt Pocock](https://github.com/mattpocock/skills)
- [Repositorio de Ponytail](https://github.com/DietrichGebert/ponytail)
- [Security Audit Skill de Cloudflare](https://github.com/cloudflare/security-audit-skill)
