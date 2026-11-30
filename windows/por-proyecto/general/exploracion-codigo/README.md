# Serena y GitNexus por repositorio

Añade a la sección de exploración de código del `AGENTS.md` del repositorio las reglas de las herramientas que ese proyecto tenga configuradas. Si usa ambas, añade también las reglas de uso conjunto.

## Serena

```markdown
- Use Serena for semantic navigation, symbol references, targeted code reading, editing, and localized refactoring.
- Fall back to native tools when Serena is unavailable or its results are incomplete.
```

[Documentación oficial de Serena](https://github.com/oraios/serena).

## GitNexus

```markdown
- Use GitNexus for architectural exploration, execution flows, dependency analysis, and change impact assessment.
- Fall back to native tools when the GitNexus index is unavailable, stale, or incomplete.
```

[Instalar GitNexus y comprobar el índice del repositorio](exploracion-codigo.md).

## Uso conjunto

```markdown
- Choose the tool that fits the task and avoid duplicate queries.
- Combine both only when architectural analysis requires precise symbol inspection or modification.
```
