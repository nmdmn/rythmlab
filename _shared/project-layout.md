# Project layout — predictable defaults, documented exceptions

## Document responsibilities

- `README.md` is the human-facing overview: purpose, structure, requirements, setup,
  configuration, build, usage, validation, architecture and license. Populate its
  project placeholders with verified information during Phase 0.
- `PLAN.md` summarizes scope, phase links, dependencies, status, ownership, progress,
  next tasks and blockers. Detailed evidence belongs in phase documents.
- `plan/phase-<id>-<short-description>.md` records each phase. Use zero-padded
  filenames such as `phase-00-project-initiation.md`; use `01a` for a split scope.
- [_templates/phase.md](../_templates/phase.md) is the mandatory phase format.
- `AGENTS.md` and `CONTEXT.md` route; shared rules live here, not in those catalogs.

## Source boundaries

Keep implementation under `source/` by default: code, tests, scripts, infrastructure,
schemas, notebooks and product assets. Organize it for the actual project.
Follow framework-required layouts when necessary; document exact exceptions and
their reasons in README and the relevant phase before scaffolding. Avoid competing
source roots without a concrete tooling reason.

Workspace knowledge belongs in `_shared/`, `_templates/` and `CONTEXT.md` contracts;
execution records belong in `plan/`. These are not implementation assets.
Keep root files limited to entry/project documentation, license notices and
tooling-required metadata by default; framework-required implementation paths are
documented exceptions. The named ICM folders and workspace container are allowed.

Preserve empty required directories with `.gitkeep`; remove it when real files
populate a directory. The default local workspace container uses `/worktrees/*`,
`!/worktrees/CONTEXT.md` and, only while empty, `!/worktrees/.gitkeep`.
Actual checkouts must remain ignored; the contract is trackable documentation.
External worktrees need no repository ignore rule.

## License and clients

During Phase 0, ask whether the default MIT license suits the actual project.
Keep it unless the operator chooses a replacement. Record the decision in Phase 0;
update README and LICENSE to the actual choice, preserving applicable upstream
notices, including Ádám Faragó's. Verify copyright years against actual authorship;
never blindly replace the author or original year.

OpenCode reads `AGENTS.md` directly. If Claude Code is used, `CLAUDE.md` contains only
`@AGENTS.md`; if Gemini CLI is used, `GEMINI.md` contains only `@./AGENTS.md`.
Other clients get their supported one-line pointer, never a second rules copy.
