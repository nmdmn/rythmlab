# Planning contract — select and verify one eligible phase

## Inputs

- Working (this run): `../PLAN.md`.
- Working (this run): `phase-00-project-initiation.md` only for actual initiation;
  otherwise the exact assigned phase path linked from PLAN.
- Reference (every run): `../_templates/phase.md`.
- Reference (every run): `../_shared/planning.md`.

Do NOT load: every phase, unrelated implementation, or the entire shared shelf.

## Process

1. Confirm assignment and read the linked phase. In a repository, compare it with
   committed `dev` before selecting work.
2. Confirm dependencies are integrated and commands resolved. Copy the template
   for new phases; record decisions instead of inventing requirements.
3. Route initiation to bootstrap or implementation to the source contract.
4. Record actual results in the phase; summarize only this phase in PLAN.

## Outputs

- Updated assigned phase specification, evidence and handoff.
- Corresponding summary row in `../PLAN.md`.

## Check

A person compares phase schema, assignment, dependencies, evidence and PLAN summary.
Missing checks or unresolved blockers stop progression; a passed acceptance gate
permits **Ready to merge**, not automatic integration.
