# Phase 4 — Local web interface and persistence

| Field | Value |
|---|---|
| Phase ID | 4 |
| Status | In progress |
| Owner | session-20261207-db0a |
| Branch | feature/web-interface |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 3 |
| Dev baseline | cb6621dde970d5e1179e52fe2d923d208af48235 |
| Last updated | 2026-12-07 |

## 1. Objective

Deliver the integrated accessible local composition UI.

## 2. Scope

- In scope: deliverables and tasks below, as specified in [product contract](product-spec.md).
- Out of scope: later phases, remote deployment and unrelated template changes.
- Constraints: source layout, local-only operation, guarded-automatic integration; no speculative features.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-04-01 | Dependency 3 integrated; exclusive assignment and worktree | P3 verified on dev cb6621d; same owned workspace and distinct feature; sequential operator assignment | No |
| D-04-02 | Product contract and Phase 0 stack decisions | Confirmed product/shared-wheel contract and delegated review; browser tooling already introduced in Phase 2 | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/ui/` | Transport, layer controls, shared grid, single concentric wheel, project persistence |
| `source/src/main.ts` | App wiring |
| `source/tests/app.spec.ts` | Browser integration tests |

## 5. Tasks

- [ ] T-04-01 — Implement transport, layer CRUD, shared grid/wheel per [UI contract](shared-wheel-ui.md), global step control, layer controls, cycle statistics and separate preview/MIDI pitch. (A-04-01).
- [ ] T-04-02 — Wire audio and MIDI; implement stop-on-edit policy and responsive accessible UI. (A-04-02).
- [ ] T-04-03 — Implement versioned localStorage and JSON import/export; validate size and schema; add browser tests. (A-04-03).

## 6. Acceptance criteria

- [ ] A-04-01 — Exactly one circular sequencer with N aligned spokes, one ring per layer and one radial playhead; global N changes all rings and grid rows atomically. No per-layer step controls or wheels. Wheel/grid edits synchronize; keyboard navigation works; no audible clock depends on DOM.
- [ ] A-04-02 — Reload restores valid project; malformed imports preserve current state; reset confirmation works.
- [ ] A-04-03 — Browser tests cover add/duplicate/remove, global N changes, ring/grid edits, N=64 and 32 layers with zoom/scroll, mode change, mute/solo, export download and rapid transport; no external runtime requests. Reject legacy per-layer-length imports without modifying state.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled mode.
**Merged into dev** requires authorized integration and verified publication; see
[integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-04-01 | `source/` | `npm ci` then `npm run typecheck`, `npm test`, `npm run build` | Exit 0; record actual versions and results |
| V-04-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees` and `git diff --check` | No broken links or whitespace errors |
| V-04-03 | `source/` | Execute each acceptance fixture above; record expected vs actual, including manual checks where required | All criteria evidenced; missing checks block gate |
| V-04-04 | `source/` | `npx playwright install chromium` then `npm run test:e2e` | Browser suite passes |

Repeat full applicable validation on the combined integration result when authorized.

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Planning only | No repository | Product contract | Implementation and tests not run |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| B-04-01 | All | Dependency and assignment pending | Operator integrates predecessor and assigns phase |

## 9. Handoff

- Completed: None — specification only.
- Remaining: All implementation tasks and acceptance checks.
- Integration: Not started.
- Next task: Assigned agent verifies dependency and worktree, then starts T-04-01.
- Cleanup: No branch, worktree or lock created.
