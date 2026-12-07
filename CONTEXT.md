# Workspace context — lifecycle and loading map

## Form

A phase pipeline over a shelf of phase records. Stable rules live in
[_shared/](_shared/CONTEXT.md), blank starters in
[_templates/](_templates/CONTEXT.md), and run-specific evidence in
[plan/](plan/CONTEXT.md). [PLAN.md](PLAN.md) is the human-maintained summary,
not a generated index; phase documents own detailed evidence.

## Route

1. For an actual project, follow [bootstrap](_shared/bootstrap.md) and Phase 0.
2. Select an assigned eligible phase through [plan/CONTEXT.md](plan/CONTEXT.md).
3. Verify the [workspace](worktrees/CONTEXT.md), then follow the
   [implementation contract](source/CONTEXT.md).
4. Stop at the phase check. Integration defaults to operator-controlled;
   load [integration](_shared/integration.md) only when authorized.

Read the entry, the applicable contract, the assigned phase and only its relevant
references and inputs. Aim below 8,000 tokens per step; split a scope or load a
specific section if it exceeds that budget. Never load all phases or rules by default.

## Status and gates

Status is on disk in phase metadata and its PLAN summary. A check passes only with
recorded evidence. The check for each working contract is a human review; commands
provide evidence, not an implicit authorization to advance. If a check is delegated
to a script or model, it must write `check.md` beside the output, beginning with
`pass` or `fail: <why>`. A failure stops progression.

## Deliberate ICM adaptations

- Numbered phase filenames encode sequence; dependency metadata handles branches
  and split phases. Do not invent duplicate stage directories.
- Keep the required phase schema, including its status table, rather than adding a
  second frontmatter status. Plain Markdown is the portable record format here.
- Scripts live in `source/_tools/`, not root `_tools/`, to respect the source default.
- Working outputs stay in phase files and the project's real artifact paths, not
  duplicate `output/` copies of code. The phase declares exact paths.
- `worktrees/CONTEXT.md` describes workspace onboarding; actual checkouts are
  independent workspaces, not folders to crawl. External worktree locations are valid.
- OpenCode reads `AGENTS.md` directly, so it needs no alternate-name pointer.
  Add pointers for other clients only when used; see [layout rules](_shared/project-layout.md).

## Current deployment

Euclidean Rhythm Lab has a drafted project roadmap and [product contract](plan/product-spec.md).
The complete local instrument is implemented; consult PLAN for phase integration
status and completion tags. Final automated production checks pass, and the operator
has authorized closure with physical listening and actual DAW checks explicitly
unverified. Consult PLAN and the assigned
phase for current evidence. Guarded automatic integration and sequential continuation
are explicitly authorized; routine review is delegated. Actual listening and DAW
import remain Phase 5 release evidence, never assumed from automated checks.
The operator subsequently assigned Phase 6 drum-layer selection/grouped MIDI export,
with C1=MIDI36 explicitly confirmed; scope and current evidence are in that phase.
Phase 7 adds a confirmed empty-sequence reset to 120 BPM / 1/16 notes, preserving
the other global settings. Consult its phase record and PLAN for integration status.
Phase 8 adds the explicitly authorized main-only GitHub Pages workflow, without
changing local defaults, pushing/promoting main or claiming an unobserved live deployment.
Template conversion evidence is historical in [the maintenance record](plan/template-maintenance.md).
