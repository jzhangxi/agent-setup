## Code exploration

- Use native search for simple file and text lookups. Use RTK to reduce command output when it is available.
- Prefer the lowest-cost tool sufficient for the task.
- If Serena is configured for this repository, use it for semantic navigation, symbol references, targeted code reading, editing, and localized refactoring.
- If GitNexus has a current index for this repository, use it for architectural exploration, execution flows, dependency analysis, and change impact assessment.
- When both tools are available, choose the one that fits the task and avoid duplicate queries. Combine them only when architectural analysis requires precise symbol inspection or modification.
- Fall back to native tools when the relevant integration is unavailable, its results are incomplete, or its index is stale.
