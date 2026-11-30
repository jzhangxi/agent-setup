# Arquitectura de código

Ejecuta los comandos en **PowerShell normal** desde la raíz del repositorio para instalar las skills en el proyecto.

## Documentar decisiones de diseño

- `grill-with-docs` usa `grilling` y `domain-modeling` para poner a prueba un diseño y documentar el vocabulario y las decisiones que surjan.
- `domain-modeling` ayuda a definir los términos del dominio y mantener el glosario y los registros de decisiones de arquitectura.

```powershell
npx.cmd skills@latest add mattpocock/skills --skill grill-with-docs domain-modeling -a codex claude-code --copy
```

Si `grilling` aún no está disponible, sigue la [guía de planificación](../../global/planificacion.md#poner-a-prueba-planes-y-decisiones). Comprueba las skills en el [listado del repositorio](../../global/general.md#comprobar-las-skills-instaladas).

## Mejorar la arquitectura de código existente

- `improve-codebase-architecture` revisa un área del código y propone refactorizaciones para reducir el acoplamiento y facilitar las pruebas. Presenta las propuestas en un informe HTML temporal.
- `codebase-design` ayuda a diseñar la interfaz de un módulo y a comparar alternativas. La revisión de arquitectura usa esta skill para evaluar sus propuestas.

```powershell
npx.cmd skills@latest add mattpocock/skills --skill improve-codebase-architecture codebase-design -a codex claude-code --copy
```

Comprueba ambas en el [listado del repositorio](../../global/general.md#comprobar-las-skills-instaladas). Para probar la revisión, pide un informe sobre un módulo con `/improve-codebase-architecture` en Claude Code o `$improve-codebase-architecture` en Codex Desktop. Si eliges una propuesta para discutirla, la skill puede actualizar `GLOSSARY.md` o plantear un registro de decisión.

Puedes usar [GitNexus](exploracion-codigo/exploracion-codigo.md) para seguir las llamadas y dependencias del área que quieras revisar. Para configurar el gestor de tickets y la ubicación de los documentos del dominio, consulta la [configuración por repositorio de Matt Pocock](https://github.com/mattpocock/skills#2-run-setup-matt-pocock-skills).

[Guía de revisión de arquitectura de Matt Pocock](https://github.com/mattpocock/skills/blob/main/docs/engineering/improve-codebase-architecture.md).
