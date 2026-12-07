# Phase 11 — Repeated layers on a shared timeline grid

| Field | Value |
|---|---|
| Phase ID | 11 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/shared-timeline-grid |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 10 |
| Dev baseline | 7c2802d4a5086f80ed98874db6bf19a81dbea3e6 |
| Last updated | 2026-12-07 |

## 1. Objective

Compare independent layer patterns vertically on a shared timeline: a 7-step,
3-hit layer repeats four times alongside a 28-step, 7-hit layer inside one 7/4 bar.

## 2. Scope

- In scope: repeated grid projection, linked local-cell editing, cycle/bar/beat
  boundaries, aligned keyboard navigation and playback highlights, regression tests/docs.
- Inputs: product/UI contracts, app grid/playheads, CSS, model/rhythm/timeline,
  relevant browser fixtures and README.
- Out of scope: changing wheel semantics, audio/MIDI timing, project schema/defaults,
  adding independent per-repeat edits, arbitrary timeline zoom or main/push.
- Constraints: display at least one full bar and one full longest layer, rounded
  to whole bars (at most 128 columns with existing limits). Do not compute a huge
  LCM for display. Follow subsequent windows during playback with correct phase;
  Stop/edits reset to step zero. Only grid content updates on window transitions,
  never rebuild transport/inspector each tick. No persisted copies or view state.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-11-01 | Assignment and baseline | User explicitly requested implementation of repeated rows over one aligned timeline. Owned clean workspace/dev/P10 7c2802d verified | No |
| D-11-02 | Editing | Displayed step s maps to local cell s modulo layer.steps. Editing any occurrence updates all matching occurrences and the wheel through one existing local override | No |
| D-11-03 | Comparison span and playback | Whole-bar window long enough to show longest layer, including muted layers. At playback window boundaries project absolute steps, never restart patterns artificially | No |
| D-11-04 | Integration | Existing guarded automatic dev integration/delegated session review/descriptive P11 policy applies. Main/operator server preserved | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/ui/timeline-grid.ts` | Pure bounded timeline-window/projection helpers |
| `source/src/ui/app.ts`, `source/src/style.css` | Aligned repeated rows, clear boundaries/range, linked edits/keyboard and absolute playback column |
| `source/tests/` | Exact requested 7/3 vs 28/7 fixture, nondivisor continuation, linked overrides, export agreement, full regressions |
| `README.md`, product/UI contracts and phase records | Accurate shared-timeline semantics and recorded validation/handoff |

## 5. Tasks

- [x] T-11-01 — Implement projection and shared grid without changing stored patterns.
- [x] T-11-02 — Test requested fixture, repeated edits, playback phase and regression compatibility.
- [x] T-11-03 — Full combined validation and delegated review on recorded commit.
- [x] T-11-04 — Guarded-integrate, publish handoff/P11 and verify cleanup.

## 6. Acceptance criteria

- [x] A-11-01 — In 7/4 at sixteenths, 7/3 vs 28/7 produces two aligned 28-cell rows; first mask repeats four times (12 total hits), second has 7 hits, with cycle boundaries at first-row columns 1/8/15/22.
- [x] A-11-02 — Editing any repeated occurrence toggles its local override, updates all corresponding occurrences/wheel and preserves other layers/step lengths. Arrow navigation uses timeline columns; labels expose absolute and local positions.
- [x] A-11-03 — One highlighted timeline column per row (not all equal local cells), correct window phase across nondivisor bar/window boundaries, Stop resets range. Bounded display includes long patterns and empty/max states safely; transport/inspector remain stable across ticks.
- [x] A-11-04 — Dev and production browser fixtures and independently decoded MIDI agree with repeated display; v3 persistence/audio/export regressions and full validation pass.

All criteria must pass before **Ready to merge**; integration additionally requires
final handoff, tag and cleanup.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-11-01 | `source/` | `npm ci`; `npm run typecheck`; `npm test`; `npm run build`; `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`; `npm run test:preview`; `npm run lint:docs`; `npm audit --omit=dev` | Full tests/build/docs pass, zero production vulnerabilities |
| V-11-02 | root | `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check`; phase heading/schema/PLAN and staged diff review | No link/schema/whitespace error or unrelated staged change |
| V-11-03 | owned worktree | Full combined checks under owned integration lock; verify unchanged baseline, ff-only dev merge, P11 ancestry and clean detached workspace/feature/lock cleanup | Only dev advances |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-11-01 | feature/shared-timeline-grid / 7c2802d4a5086f80ed98874db6bf19a81dbea3e6 | User request, status/worktree inspection | Assignment/dependency and isolated feature verified |
| 2026-12-07 | T-11-01/02/03, A-11-01 through A-11-04, V-11-01/02 and combined V-11-03 | feature/shared-timeline-grid / ad7981340532924573cedb66f8619b81868a653e | All documented commands under owned integration lock; actionlint 1.7.12; [delegated review](check.md) | 43 unit, 15 dev-browser, 8 production-browser and 6 Python tests pass; install/typecheck/build/docs/108 links/schema/actionlint/whitespace and zero-vulnerability production audit pass against unchanged dev/P10 |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | None | Not applicable |

## 9. Handoff

- Completed: T-11-01 through T-11-04 and all acceptance criteria.
- Remaining: None assigned. Physical listening/actual DAW and live GitHub execution
  remain unverified under prior closure, not claimed successes.
- Integration: Guarded fast-forward reached 7d4df30 from unchanged dev/P10 7c2802d;
  final handoff publication/P11 marks completion. No main promotion or push performed.
- Next task: Operator may promote dev; compare repeated layers in Aligned groove grid.
- Cleanup: Finalization detaches the clean owned workspace, deletes only its merged
  feature and releases its lock; post-command verification is required.
