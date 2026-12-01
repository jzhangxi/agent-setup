## Code exploration

- Choose the lowest-cost tool sufficient for the task. Use native search and RTK for simple file and text lookups where allowed by the active Serena context.
- If Serena is configured, verify the active project and follow its native instructions for semantic navigation, symbol references, targeted code reading, editing, and localized refactoring.
- If GitNexus is configured, use its relevant standard skill for architecture, execution flows, dependency tracing, and structural change impact. Bind the correct repository or checkout, limit graph results, and check freshness.
- Use GitNexus impact analysis before significant cross-module changes; do not run it for every trivial edit. Use Serena for precise symbol inspection and edits when appropriate.
- Avoid duplicate queries and unnecessary full-file reads. Combine tools only when each adds evidence. Verify relevant source code and tests; graph results are not proof of runtime behavior.
- If the GitNexus index is stale and needed, refresh with `gitnexus analyze --index-only`; avoid concurrent rebuilds of the same index. Serena normally updates its LSP index automatically. Use native tools as a fallback if the integration is unavailable or incomplete, respecting the active client instructions.
- Keep project instructions and onboarding memories concise; do not duplicate them or generate broad documentation without a reason.
