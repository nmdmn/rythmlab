# Template shelf — copy the required record shape

## Inputs

- Working (this run): the operator's agreed scope and assignment.
- Reference (every run): `phase.md`.
- Reference (every run): `../_shared/planning.md`.

Do NOT load: unrelated phases or all shared rules.

## Process

1. Copy `phase.md` to the assigned phase filename under `plan/`.
2. Fill its fields without removing headings or columns. Define exact input and
   output paths, acceptance criteria and runnable checks.
3. Add the phase link, dependency, owner and next action to PLAN. For template
   maintenance, use a separate maintenance record instead of a project phase.

## Outputs

- A phase specification and its PLAN row, or a separately identified maintenance record.

## Check

A person compares the record with `phase.md`, confirms scope/ownership and verifies
that its commands and expected results are concrete. Missing decisions stop execution.
