# Phase 4 — Local web interface and persistence

| Field | Value |
|---|---|
| Phase ID | 4 |
| Status | Merged into dev |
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

- [x] T-04-01 — Implement transport, layer CRUD, shared grid/wheel per [UI contract](shared-wheel-ui.md), global step control, layer controls, cycle statistics and separate preview/MIDI pitch. (A-04-01).
- [x] T-04-02 — Wire audio and MIDI; implement stop-on-edit policy and responsive accessible UI. (A-04-02).
- [x] T-04-03 — Implement versioned localStorage and JSON import/export; validate size and schema; add browser tests. (A-04-03).

## 6. Acceptance criteria

- [x] A-04-01 — Exactly one circular sequencer with N aligned spokes, one ring per layer and one radial playhead; global N changes all rings and grid rows atomically. No per-layer step controls or wheels. Wheel/grid edits synchronize; keyboard navigation works; no audible clock depends on DOM.
- [x] A-04-02 — Reload restores valid project; malformed imports preserve current state; reset confirmation works.
- [x] A-04-03 — Browser tests cover add/duplicate/remove, global N changes, ring/grid edits, N=64 and 32 layers with zoom/scroll, mode change, mute/solo, export download and rapid transport; no external runtime requests. Reject legacy per-layer-length imports without modifying state.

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
| 2026-12-07 | All tasks, criteria and V-04-01 through V-04-04 | feature/web-interface / bb07c648a3e49bda18b2acdc98ec53db841f3ad7; dev cb6621d | Under owned lock: clean install, typecheck, unit/build/browser/docs/link/Python/whitespace; delegated UI/code review | All pass: 16 unit tests, 9 Chromium 159 scenarios, 6 Python tests, 90 links/inputs and zero lint issues. Browser fixtures cover default 4×16, global 7-step update, synchronized overrides and decoded MIDI onset, keyboard navigation, CRUD, solo/mute, downloads, persistence, invalid/legacy/oversized import preservation, confirmation, zero layers, 32×64 density/zoom and 768px body-fit, transport edits and hidden tab |
| 2026-12-07 | Failed checks and corrections | feature/web-interface / e56cb40 then bb07c64 | Initial typecheck, combined browser run, repeated browser suite and full-page screenshot review | Added missing pinned Node test typings. Initial physical-device rapid-restart observation intermittently suspended Chromium; app correctly stopped. Real silent-sink fixture removes device dependency without mocking clock/graph, and explicit suspension test verifies policy. All 9 scenarios repeated 3 times (27 runs) pass; full combined run then passes. Default wheel clipping corrected after visual inspection; overview remains visible during zoom |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking interface check; physical listening/actual DAW evidence remains at release | Not applicable |

## 9. Handoff

- Completed: All current-phase tasks, criteria, UI/code review and full combined validation.
- Remaining: No unchecked Phase 4 task.
- Integration: Dev verified at d045746aff4abd7123fb4f75847eb8e6607f9b9b; tested bb07c64 against cb6621d.
- Next task: Annotate P4 after handoff publication, then verify Phase 5 dependency.
- Cleanup: Detach, delete merged owned feature and release owned lock; retain workspace.
