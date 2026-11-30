# Planificación y decisiones

## Superpowers

Superpowers aporta skills para diseñar, planificar, implementar y verificar cambios.

### Claude Code

Dentro de **Claude Code**, instala el plugin desde el catálogo oficial.

```text
/plugin install superpowers@claude-plugins-official
/reload-plugins
```

Comprueba que aparece en `/plugin` y sigue la [prueba de Superpowers](#verificar-superpowers).

### Codex

Elige una de estas dos vías de instalación para tu usuario de Codex.

- **App de Codex para Windows**. Abre **Plugins**, busca **Superpowers** y pulsa **+**.
- **Codex CLI**. Ejecuta `codex` en PowerShell. Dentro de la sesión de Codex, escribe `/plugins`, busca **Superpowers** y elige **Install Plugin**.

Con una vía basta. Comprueba que aparece en **Plugins** y sigue la [prueba de Superpowers](#verificar-superpowers).

### Verificar Superpowers

La prueba interactiva queda pendiente en Claude Code y en Codex Desktop. Realiza las comprobaciones por separado en cada cliente.

#### Activación automática

Abre un chat nuevo en el repositorio `agent-setup` y envía esta petición sin mencionar Superpowers.

> Quiero una guía rápida para comprobar `agent-setup` en un PC nuevo. Revisa el README y las guías de Windows. Ayúdame a decidir si conviene añadir la lista de comprobación al README o a la guía de configuración general. Antes de editar, explícame las opciones, recomiéndame una y espera mi decisión.

Busca en la actividad del chat que se haya cargado una skill de Superpowers, por ejemplo `brainstorming`. Una pregunta o un plan también podrían venir del `AGENTS.md` global. Si la actividad no muestra la carga, deja la activación automática como pendiente de confirmar.

#### Activación explícita

Si la activación automática queda sin confirmar, abre otro chat en `agent-setup`. Busca `brainstorming` en el selector de skills, selecciónala y repite la petición. Comprueba en la actividad que se haya cargado la skill de Superpowers y registra este resultado por separado.

## Poner a prueba planes y decisiones

`grill-me` inicia una entrevista para aclarar un plan o una decisión. Se instala junto a `grilling`, que ordena las preguntas según las decisiones que deben resolverse primero.

Instala estas skills desde **PowerShell normal**, con tu cuenta habitual. Los comandos se aplican al usuario de Codex.

```powershell
npx.cmd skills@latest add mattpocock/skills --skill grill-me grilling -a codex claude-code -g
```

Comprueba ambas skills en el [listado de usuario](general.md#comprobar-las-skills-instaladas).

## Fuentes oficiales

- [Repositorio de skills de Matt Pocock](https://github.com/mattpocock/skills)
- [Superpowers en Claude Code](https://github.com/obra/superpowers#claude-code)
- [Superpowers en el catálogo de plugins de Codex](https://github.com/openai/plugins/blob/main/plugins/superpowers/README.md)
