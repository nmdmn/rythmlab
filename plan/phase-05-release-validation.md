# Phase 5 — Release validation and operator handoff

| Field | Value |
|---|---|
| Phase ID | 5 |
| Status | Not started |
| Owner | Unassigned |
| Branch | Unassigned |
| Worktree | Unassigned |
| Dependencies | 04 |
| Dev baseline | Not established |
| Last updated | 2026-12-07 |

## 1. Objective

Verify real workflow, document local setup and hand off a reproducible release.

## 2. Scope

- In scope: deliverables and tasks below, as specified in [product contract](product-spec.md).
- Out of scope: later phases, remote deployment and unrelated template changes.
- Constraints: source layout, local-only operation, operator-controlled integration; no speculative features.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-05-01 | Dependency 04 integrated; exclusive assignment and worktree | Pending verification | Yes |
| D-05-02 | Product contract and Phase 0 stack decisions | Proposed contract; confirm integrated decisions before work | Yes |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `README.md` | Verified setup, commands, architecture, limitations and troubleshooting |
| `plan/phase-05-release-validation.md` | Full test, listening and DAW acceptance evidence |

## 5. Tasks

- [ ] T-05-01 — Run full clean install, typecheck, unit, browser and build checks; inspect local network binding. (A-05-01).
- [ ] T-05-02 — Execute manual listening and DAW import checklist with operator; document unresolved symptom and fixes. (A-05-02).
- [ ] T-05-03 — Review all acceptance evidence and license, update README and stop at operator-controlled integration gate. (A-05-03).

## 6. Acceptance criteria

- [ ] A-05-01 — Clean installation, build and tests pass on recorded Node/browser versions; localhost only.
- [ ] A-05-02 — Operator confirms click audibility/distinction, no clipping/stuck sound and satisfactory rhythm timing; DAW imports correct tracks and custom mapping; operator confirms one shared wheel shows every layer and simultaneous hits align visually and audibly.
- [ ] A-05-03 — No unresolved required checks; exact commands, limitations and reproducible evidence recorded.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled mode.
**Merged into dev** requires authorized integration and verified publication; see
[integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-05-01 | `source/` | `npm ci` then `npm run typecheck`, `npm test`, `npm run build` | Exit 0; record actual versions and results |
| V-05-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees` and `git diff --check` | No broken links or whitespace errors |
| V-05-03 | `source/` | Execute each acceptance fixture above; record expected vs actual, including manual checks where required | All criteria evidenced; missing checks block gate |
| V-05-04 | `source/` | `npx playwright install chromium` then `npm run test:e2e` | Browser suite passes |

Repeat full applicable validation on the combined integration result when authorized.

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Planning only | No repository | Product contract | Implementation and tests not run |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| B-05-01 | All | Dependency and assignment pending | Operator integrates predecessor and assigns phase |

## 9. Handoff

- Completed: None — specification only.
- Remaining: All implementation tasks and acceptance checks.
- Integration: Not started.
- Next task: Assigned agent verifies dependency and worktree, then starts T-05-01.
- Cleanup: No branch, worktree or lock created.
