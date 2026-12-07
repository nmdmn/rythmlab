# Phase 7 — Empty sequence reset

| Field | Value |
|---|---|
| Phase ID | 7 |
| Status | In progress |
| Owner | session-20261207-db0a |
| Branch | feature/clear-layers |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 6 |
| Dev baseline | 4f77bb50f54a4e69d5ec53e6861efa19487d8ca5 |
| Last updated | 2026-12-07 |

## 1. Objective

Provide a confirmed Reset sequence action that removes all layers and resets timing
to 120 BPM and sixteenth notes without restoring factory layers.

## 2. Scope

- In scope: immutable resetSequence domain method, separate UI action, confirmation,
  stop/reset and persistence through existing state updates, regression tests and docs.
- Out of scope: changing Reset defaults/factory settings, cycle length or other
  global settings; drum/MIDI/audio redesign; main promotion or remote operations.
- Inputs: `product-spec.md` rhythm/UX sections, `../source/src/domain/model.ts`,
  `../source/src/ui/app.ts`, relevant domain/dev/production browser tests and README usage.
- Constraints: user clarified 120 BPM / 1/16 subdivision after initial request;
  preserve N, scale, volumes, duration, metronome and export bars. Guarded automatic
  integration, delegated review and descriptive P7 tag remain authorized.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-07-01 | Assignment and workspace | User requested reset removing all layers; dev/P6 4f77bb5 integrated, same clean owned workspace and distinct feature | No |
| D-07-02 | Reset timing and retained settings | User clarified “16nth notes and 120 bpm”: set subdivision=4 and bpm=120, remove every layer; preserve shared cycle length and remaining global settings | No |
| D-07-03 | Confirmation and integration | Reset sequence asks confirmation like existing Reset defaults, uses validated state update to stop playback/save; existing guarded integration/review/tag authorization applies | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/domain/model.ts` | Pure immutable resetSequence operation, valid/idempotent empty state at 120 BPM / 1/16 |
| `source/src/ui/app.ts` | Separate Reset sequence action, explicit confirmation and normal transport/persistence behavior |
| `source/tests/domain.test.ts`, `source/tests/sequence-reset.ts`, dev/production browser suites | Mixed-layer removal, preserved other globals/input, cancellation, live stop/reset, reload/JSON and re-adding a layer |
| `source/playwright.config.ts`, request-origin fixture | Validated optional test-only dev port so the operator's active app server is preserved; default app binding/port unchanged |
| `README.md`, product contract and phase records | Clear distinction from Reset defaults; verified evidence and handoff |

## 5. Tasks

- [ ] T-07-01 — Implement domain and UI reset with clarified timing and confirmation.
- [ ] T-07-02 — Test behavior on dev and production builds; update usage/contracts.
- [ ] T-07-03 — Run full combined validation and publish tested-commit/delegated review.
- [ ] T-07-04 — After acceptance, guarded-integrate into dev, publish handoff, annotate P7 and verify cleanup.

## 6. Acceptance criteria

- [ ] A-07-01 — Reset removes every melodic/drum layer, sets 120 BPM/subdivision 4, preserves every other global setting, leaves input unchanged and is idempotent on an already-reset state.
- [ ] A-07-02 — Cancel leaves state unchanged; confirm stops playing/reset to step zero, empties rings/grid while retaining N spokes, saves zero layers, and round-trips reload/JSON. Adding a layer afterward works with retained N. Reset defaults remains a separate full-factory action.
- [ ] A-07-03 — Full typecheck/unit/dev-browser/production-browser/build/docs/link/schema/tooling validation passes with recorded evidence and delegated review; no unrelated changes.

All criteria must pass before **Ready to merge**. Guarded integration is authorized;
**Merged into dev** additionally requires T-07-04 publication/tag and cleanup verification.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-07-01 | `source/` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`, `npm run test:preview`, `npm run lint:docs` | All pass; new domain and dev/production reset fixtures prove clarified behavior; operator server on 5173 untouched |
| V-07-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check`; explicit staged diff review and `git diff --cached --check`; compare phase schema/PLAN/actual workspace with contracts | No broken links, schema/status mismatch, whitespace error or unrelated staged file |
| V-07-03 | Owned worktree | Full combined checks under owned integration lock; verify unchanged dev baseline, integrated tip and annotated P7 ancestry; clean/detach owned workspace and release lock | Passing work integrated into dev only; main untouched; no owned resource left behind |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-07-01, D-07-02 | feature/clear-layers / 4f77bb50f54a4e69d5ec53e6861efa19487d8ca5 | Operator request and timing clarification; branch/worktree/dev inspection | Clear layers plus 120 BPM / 1/16 assigned; same clean owned workspace on new feature from integrated dev/P6 |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No unresolved decision | Not applicable |

## 9. Handoff

- Completed: Scope/timing clarified and workspace verified.
- Remaining: T-07-01 through T-07-04 and acceptance checks.
- Integration: Not started; feature from dev 4f77bb5.
- Next task: Implement resetSequence and separate confirmed UI action.
- Cleanup: Same owned workspace retained; no integration lock held.
