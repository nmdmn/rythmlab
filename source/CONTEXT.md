# Implementation contract — deliver only the assigned phase

## Inputs

- Working (this run): `../PLAN.md`; follow its exact assigned phase link for scope,
  relevant source paths and validation commands.
- Reference (every run): relevant setup, usage and validation sections of `../README.md`.
- Reference (every run): `../_shared/project-layout.md`.
- Reference (every run): `../_shared/git-workflow.md` for repository implementation;
  load only relevant workspace/commit sections.
- Reference (every run): `../_shared/planning.md`, execution/handoff section;
  load specification rules only when updating a specification.

Do NOT load: unrelated phases, all source, other checkouts' uncommitted work, or
integration rules before an integration is authorized.

## Process

1. Verify ownership, dependencies and the isolated workspace using the workspace
   contract. An explicitly authorized template-maintenance exception may run in place.
2. Read only the assigned phase's exact inputs. If paths or commands are unspecified,
   resolve the specification first.
3. Implement small coherent changes, add tests and update usage documentation.
   Keep source here by default; document framework-required exceptions.
4. Run the phase's documented checks. Record actual tested commits/results, commit
   scoped changes in a repository, and update phase evidence and PLAN.

## Outputs

- Implementation artifacts at the exact paths declared by the assigned phase.
- Tests and accurate documentation.
- Updated phase evidence and PLAN summary.

## Check

A person reviews diffs and the recorded acceptance results against the assigned
phase. Failures stop here. A pass marks **Ready to merge** and routes to the
authorized integration mode; never start the next phase automatically.
