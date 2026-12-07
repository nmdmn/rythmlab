# Safety — preserve operator work and report verified outcomes

## Boundaries

- Preserve unfamiliar files and changes. Inspect before replacing them; ask before
  destructive or out-of-scope actions. Never revert another session's work.
- Keep credentials out of source, logs and commits. Document dependencies and setup
  reproducibly. Inspect explicit staged diffs before committing.
- Do not spawn subagents merely because concurrency is possible. Delegation needs
  an explicit operator or applicable task instruction.
- Before a structural migration, inventory files, references, symlinks and
  case-folded destination collisions. Ask about external consumers. Copy, verify
  hashes/counts, then replace originals only after authorization and a backup.
  Preserve compatibility pointers where outside consumers are unknown.

## Markdown

Preserve operator spacing, wrapping and indentation; keep formatting changes scoped.
Use [the existing lint policy](../.markdownlint.json). Honor disabled rules; never
re-enable them or add stricter overrides without a request.
Run the configured Markdown linter when available and report unavailable checks.
Manual review is not a lint pass.

## Reporting

Report changed files, validation results, blockers, worktree, branch and tested
commit (or why none), and the next unchecked task. Record failed and skipped checks
honestly. Never mark a task complete without supporting evidence.
