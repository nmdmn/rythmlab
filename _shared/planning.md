# Planning — specify, execute and hand off one checked phase

## Specification

Before implementation, copy [the phase template](../_templates/phase.md).
Preserve metadata field names, numbered headings, table columns and order.
Add rows/tasks as needed; use `None` or `Not applicable — <reason>` instead of blanks.

Define an observable objective, in/out scope, dependencies, blocking decisions,
deliverables, stable task IDs, testable acceptance criteria, exact validation
commands with working directories and expected results, evidence, blockers and handoff.
Resolve command placeholders before **In progress**, except Phase 0, which discovers
project commands. Available Git and documentation checks still apply during initiation.
Missing required checks block **Ready to merge**.

## Status and ownership

Use only **Not started**, **In progress**, **Blocked**, **Ready to merge** and
**Merged into dev** in phase metadata and PLAN. Check tasks and acceptance criteria
only after recording evidence. Evidence names the tested commit, or explicitly
`uncommitted/no repository`, command/artifact, observed result and date.
Preserve historical evidence and branch references.

The phase's Owner is the responsible workspace/session ID, not its branch or a
permanent role. Record the actual worktree and feature branch separately.
An optional callsign does not replace ownership or reserve a scope.

Read PLAN, the assigned phase, README, applicable contracts and relevant files
before editing. Dependencies must be **Merged into dev**. Without an assignment,
propose the first eligible incomplete phase and confirm ownership if sessions may
be active; never take over another assignment. Record independent parallel scopes
and dependencies in committed `dev` before launching concurrent implementation.

## Execution and handoff

Keep changes small. Choose tools only after requirements are known. Add appropriate
tests and keep setup/usage documentation accurate. After each session, update only
your phase and its summary row: status, tasks, evidence, blockers and next action.
Keep blocked progress on its feature branch; do not overwrite other phases with
stale branch state.

Passing acceptance means **Ready to merge**, not integrated or released.
Follow [integration](integration.md) only when authorized. Stop at the phase boundary.
During Phase 0, replace project-specific README/PLAN placeholders with verified
information or explained exclusions; reusable templates retain their placeholders.

## Template maintenance exception

Explicitly authorized maintenance of this reusable, uninitialized template may run
in place without Git or a worktree. Record scope, validation, backup, blockers and
handoff in a separate maintenance record copied from the phase template.
Do not assign it a project phase number or mark Phase 0 complete.
Do not initialize Git, invent an application stack, or fabricate merge evidence.
In an existing repository, implementation still requires an isolated worktree unless
the operator explicitly approves an in-place maintenance exception.
