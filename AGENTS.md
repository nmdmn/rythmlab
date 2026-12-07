# Euclidean Rhythm Lab — entry and routing

This project uses the supplied ICM phase pipeline. Phase 0 is assigned; consult PLAN for its current gate.
For Phase 0 and assigned implementation phases, load the [product contract](plan/product-spec.md)
sections relevant to the task.

## Start here

Read [CONTEXT.md](CONTEXT.md) for lifecycle and context-loading boundaries.
Read [safety](_shared/safety.md) before any edits or commands that change state.

## Route by task

| Task | Read next | Stop at |
|---|---|---|
| Understand or use the project | [README.md](README.md) | Verified documented usage |
| Find status or select a phase | [PLAN.md](PLAN.md), [planning contract](plan/CONTEXT.md) | Confirmed assignment |
| Initiate an actual project | [bootstrap](_shared/bootstrap.md) | Phase 0 acceptance gate |
| Onboard an implementation session | [workspace contract](worktrees/CONTEXT.md) | Verified isolated workspace |
| Implement assigned work | [source contract](source/CONTEXT.md) | Assigned phase acceptance gate |
| Create a phase | [template shelf](_templates/CONTEXT.md) | Complete, validated specification |
| Integrate completed work | [integration](_shared/integration.md) | Authorized integration and handoff |
| Maintain this reusable template | [planning rules](_shared/planning.md) | Maintenance record and review |
| Find a specific rule | [rules catalog](_shared/CONTEXT.md) | Only the relevant reference |

Load the assigned phase and its named inputs, not the whole workspace.
Do not continue past a failed check or start the next phase without assignment.
