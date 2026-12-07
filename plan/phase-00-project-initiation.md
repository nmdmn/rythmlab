# Phase 0 — Project initiation

| Field | Value |
|---|---|
| Phase ID | 0 |
| Status | Not started |
| Owner | Unassigned |
| Branch | Unassigned |
| Worktree | Unassigned |
| Dependencies | None |
| Dev baseline | Not established |
| Last updated | Not started — set YYYY-MM-DD when assigned |

## 1. Objective

Turn this template into an accurately documented project foundation: agreed scope,
an appropriate skeleton, a populated human-facing README, detailed implementation
phases, and an isolated agent workspace with verified Git history.

## 2. Scope

- In scope: project definition, stack decisions, minimal scaffolding, README completion,
  project-specific planning, repository initialization when needed, branches and the
  initiating agent's worktree.
- Out of scope: implementing later product features, remote publication, production
  deployment, and agent promotion of `dev` to `main`.
- Constraints: no assumed stack or requirements; implementation defaults to
  `source/` with documented framework-required exceptions. Workspace knowledge and
  execution records use their ICM homes. Keep the root clean; default local
  workspaces use `worktrees/`, while established external layouts are supported.
  Keep the provided MIT license unless the operator chooses a replacement; preserve
  applicable attribution, existing files and repository history. Bootstrap access
  follows [the bootstrap contract](../_shared/bootstrap.md).

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-00-01 | Operator assigns initiation and confirms target directory | Pending | Yes |
| D-00-02 | Purpose, audience, scope, constraints and initial success criteria | Drafted in [product contract](product-spec.md); confirm scope with operator | Yes |
| D-00-03 | Stack, source layout, tool versions and validation approach | Proposed TypeScript strict, Vite, Vitest, Playwright, native Web Audio; all tooling under `source/`; confirm compatible Node LTS and lock versions | Yes |
| D-00-04 | Repository state and initial committed baseline | Pending target inspection; preserve any existing history | Yes |
| D-00-05 | Unique workspace ID, exclusive phase ownership and workspace location | Pending assignment and branch/worktree inspection; optional callsigns are not a fixed roster limit | Yes |
| D-00-06 | License, attribution, copyright years and distribution expectations | Ask the operator to consider the default MIT license naming Ádám Faragó, 2026; record confirmation or an explicit override, preserving required upstream notices | Yes |
| D-00-07 | Integration mode and authorization | Default `operator-controlled`; confirm during initiation. Any project-wide `guarded-automatic` opt-in must be explicit and recorded in PLAN | Yes |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `README.md` | Actual purpose, layout, prerequisites, setup, configuration, build, run, validation and architecture; explained exclusions where not applicable |
| `LICENSE` | Confirmed MIT license or operator-chosen replacement; correct attribution and justified copyright years, with required upstream notices preserved |
| `PLAN.md` | Actual project scope, ordered implementation phases, dependencies, assignments and next milestone |
| `plan/phase-00-project-initiation.md` | Completed initiation record with verified evidence and handoff |
| `plan/phase-<id>-<short-description>.md` | Each planned phase follows the mandatory template and has a concrete acceptance gate |
| `.gitignore` | `/worktrees/*` and `!/worktrees/CONTEXT.md` preserve the contract while ignoring actual internal workspaces; appropriate generated/secret-file ignores |
| `source/` and documented tooling-required exceptions | Minimal agreed implementation skeleton, including tests and supporting assets, with no speculative features |
| Project root | Entry/project documentation, ICM shelves/records, license notices and essential tooling metadata; exceptions documented in README |
| Git repository | Committed `main` baseline, preserved or newly created `dev`, feature branch and named agent worktree |

## 5. Tasks

- [ ] T-00-01 — Confirm initiation, target, scope, ownership and integration mode with the operator; resolve D-00-01, D-00-02 and D-00-07.
- [ ] T-00-02 — Agree stack, source default and any framework-required exceptions, tool versions and verification strategy; resolve D-00-03. Ask the operator to consider whether the default MIT license suits the project. Record confirmation or an explicit override; if overridden, update `LICENSE` and the README to state the actual chosen license without override instructions. Preserve applicable attribution and review/update copyright years as warranted; resolve D-00-06 and record the decisions.
- [ ] T-00-03 — Inspect whether the target belongs to an existing repository. For a new repository, initialize `main`, create safe ignore rules and commit explicit baseline files under the bootstrap exception. For an existing one, use its committed baseline; ask if required branches/history are missing. Record the initial `main` hash.
- [ ] T-00-04 — Inspect branches and worktrees, reserve a unique workspace ID (callsign optional), create `dev` only if absent, and create a distinct feature/owned worktree from current `dev`. Use the default internal path or preserve an established external layout. Move the actual session working directory there; record ID, title or client limitation, path, branch and starting `dev` commit separately.
- [ ] T-00-05 — In the owned worktree, create the agreed minimal skeleton under `source/` by default, documenting framework-required exceptions and reasons in README. Preserve ICM contracts and appropriate ignore rules, including `/worktrees/*` and `!/worktrees/CONTEXT.md` for internal checkouts. Use `.gitkeep` only for truly empty required directories. Keep the root clean; do not implement later features.
- [ ] T-00-06 — Populate every project-specific README section with accurate information, exact commands or explained exclusions. Link the actual `LICENSE` and describe the confirmed project license and attribution. Distinguish a missing capability from a genuinely inapplicable step.
- [ ] T-00-07 — Populate the project overview and create the detailed implementation phase documents. Define dependencies, scope, gates, commands and explicit parallel assignments if any.
- [ ] T-00-08 — Run V-00-01 through V-00-06, record actual evidence, and commit small coherent steps under [the Git workflow](../_shared/git-workflow.md).
- [ ] T-00-09 — Publish **Ready to merge** after the acceptance gate and stop for operator integration by default. If explicitly authorized, use the guarded integration contract. After integration, verify the integrated commit and publish **Merged into dev** in both planning documents. Clean up only as authorized; stop at the phase boundary.

## 6. Acceptance criteria

- [ ] A-00-01 — Requirements and blocking decisions are resolved and documented without invented project details.
- [ ] A-00-02 — The agreed skeleton follows the source default or documented framework-required exceptions. ICM documentation and records remain separate from implementation; root metadata exceptions are documented. README project placeholders are replaced by verified information or explained exclusions, with runnable commands for supported operations.
- [ ] A-00-03 — Every planned phase has a linked detail document conforming to `_templates/phase.md`; summary statuses, ownership and dependencies agree.
- [ ] A-00-04 — The actual session works in its owned worktree on a feature created from the recorded `dev` baseline. Workspace ID, responsibility, path and branch are recorded separately. Internal checkouts are ignored while the workspace contract remains trackable; external layouts are recorded explicitly.
- [ ] A-00-05 — `main` still points to its recorded initial baseline; existing history and other sessions' worktrees are untouched.
- [ ] A-00-06 — Required checks pass with recorded evidence; unsupported or unavailable required checks remain blockers, not invented successes.
- [ ] A-00-07 — The operator's license choice is recorded, README links the correct license, applicable upstream notices are preserved, and copyright years match verified authorship dates.
- [ ] A-00-08 — Integration mode is confirmed and matches PLAN. No automatic integration occurs without explicit authorization.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled
mode. **Merged into dev** additionally requires verified authorized integration
and publication of handoff metadata.

## 7. Validation

Run from the initiating agent's actual worktree after bootstrap, unless stated otherwise.
Resolve project-specific validation commands during T-00-02 and T-00-06, before the gate. Proposed scripts in `source/`: `npm ci`, `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`, `npm run preview`; add `npm run test:e2e` in Phase 4. Phase 0 must create minimal working scripts and verify only applicable commands.

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-00-01 | Agent worktree | Run `git worktree list --porcelain`, `git branch --show-current` and `git rev-parse --show-toplevel`; compare with phase metadata and the session's working directory | Correct named worktree and exclusive feature branch; session is not operating at the primary root |
| V-00-02 | Agent worktree; internal path check at its recorded primary checkout using `git -C` | Run `git rev-parse main dev` and `git merge-base --is-ancestor <recorded-dev-baseline> HEAD`; substitute the recorded hash. For an internal worktree run `git -C <primary-checkout> check-ignore --no-index <actual-relative-worktree-path>`; substitute recorded paths. Run `git ls-files --cached --others --exclude-standard -- worktrees/CONTEXT.md` in the owned worktree | `main` matches initial baseline; baseline is an ancestor (exit 0); actual internal checkout is ignored (exit 0), or external-path exclusion is recorded as not applicable; contract is trackable |
| V-00-03 | Agent worktree | Compare phase metadata, numbered headings and table columns against `_templates/phase.md`; run `python3 -I source/_tools/links.py . --skip worktrees`; manually resolve links in the skipped workspace contract and concrete template references; compare IDs/statuses/owners with PLAN | Consistent schema and overview; no broken local documentation links |
| V-00-04 | Agent worktree | Compare README with the actual skeleton and agreed decisions; inspect layout for undocumented source exceptions, root metadata, remaining project placeholders and limitations; compare README, LICENSE, upstream notices and D-00-06; compare integration mode against D-00-07 and PLAN | Accurate documentation, justified layout exceptions, consistent license/attribution/years and integration authorization; no unresolved project placeholders masquerading as implementation |
| V-00-05 | Directories specified in README | Execute every applicable exact setup/build/run/validation command documented in README; add the concrete command list here during initiation | Reproducible documented results; no required check skipped; explained exclusions for genuinely inapplicable operations |
| V-00-06 | Agent worktree | Run `git diff --check`, then after explicit staging run `git diff --cached --check`; inspect `git diff --cached` and `git status --short` before committing | No whitespace errors, unrelated files, secrets or generated artifacts staged |

Before integration, repeat the complete applicable validation on the combined result
and record its tested commit and `dev` baseline as required by
[the integration contract](../_shared/integration.md).

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| Not started | All project-initiation tasks | No repository established by this template | None | Project initiation has not run; template authoring is not project acceptance evidence |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| B-00-01 | T-00-01 through T-00-09 | Draft project scope exists; target, decisions and initiation assignment not yet confirmed | Operator confirms project requirements, target directory and initiating agent |

## 9. Handoff

- Completed: None — reusable template only; no project-initiation tasks verified.
- Remaining: T-00-01 through T-00-09.
- Integration: Not started; no feature or integrated commit established.
- Next task: Operator confirms the actual project and assigns Phase 0, starting with T-00-01.
- Cleanup: No project branches, Git worktrees or integration locks created by this template; `worktrees/` contains only its onboarding contract.
