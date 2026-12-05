# Agent instructions

## Agent-facing text budget

Treat agent-facing prose (AGENTS.md, skills, rules, architecture/spec Markdown) as context budget, not as the preferred enforcement mechanism.

Before adding or retaining a rule, classify it:

- Restates code or types: omit or delete it.
- Mechanically enforceable: encode it in a linter, compiler/type contract, schema, or test; keep prose only for the command or non-obvious reason the check cannot express.
- Irreducible judgment: keep only concise, high-signal guidance.

For a full prune, inventory files and byte sizes, classify claims, migrate enforceable rules first, then compare full, domain-only, and minimal instruction sets on representative tasks with pre-registered retention criteria and blinded grading. Recurring failures must become executable checks instead of additional prose.

