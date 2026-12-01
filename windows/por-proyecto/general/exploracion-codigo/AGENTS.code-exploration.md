## Code exploration

- Choose the lowest-cost tool sufficient for the task. Use native search and RTK for simple file and text lookups where allowed by the active Serena context.
- If Serena is configured, verify the active project and follow its native instructions for semantic navigation, symbol references, targeted code reading, editing, and localized refactoring.
- If GitNexus is configured, use its relevant standard skill for architecture, execution flows, dependency tracing, and structural change impact. Bind the correct repository or checkout, limit graph results, and check freshness.
- Use GitNexus impact analysis before significant cross-module changes; do not run it for every trivial edit. Use Serena for precise symbol inspection and edits when appropriate.
- Avoid duplicate queries and unnecessary full-file reads. Combine tools only when each adds evidence. Verify relevant source code and tests; graph results are not proof of runtime behavior.
- GitNexus indexes are normally maintained by an external `gitnexus analyze --watch` process. Never trigger a manual reindex while watch is running. If the index is stale and needed, check whether watch is active and allow its refresh to finish. Use `gitnexus analyze --index-only` only when watch is confirmed stopped and a refresh is necessary. If watch status cannot be established, ask the user or fall back to source inspection rather than starting a competing rebuild. Serena normally updates its LSP index automatically. Use native tools as a fallback if the integration is unavailable or incomplete, respecting the active client instructions.
- Keep project instructions and onboarding memories concise; do not duplicate them or generate broad documentation without a reason.
