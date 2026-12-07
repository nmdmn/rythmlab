# Phase 7 — Empty sequence reset

| Field | Value |
|---|---|
| Phase ID | 7 |
| Status | Merged into dev |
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

- [x] T-07-01 — Implement domain and UI reset with clarified timing and confirmation.
- [x] T-07-02 — Test behavior on dev and production builds; update usage/contracts.
- [x] T-07-03 — Run full combined validation and publish tested-commit/delegated review.
- [x] T-07-04 — After acceptance, guarded-integrate into dev, publish handoff, annotate P7 and verify cleanup.

## 6. Acceptance criteria

- [x] A-07-01 — Reset removes every melodic/drum layer, sets 120 BPM/subdivision 4, preserves every other global setting, leaves input unchanged and is idempotent on an already-reset state.
- [x] A-07-02 — Cancel leaves state unchanged; confirm stops playing/reset to step zero, empties rings/grid while retaining N spokes, saves zero layers, and round-trips reload/JSON. Adding a layer afterward works with retained N. Reset defaults remains a separate full-factory action.
- [x] A-07-03 — Full typecheck/unit/dev-browser/production-browser/build/docs/link/schema/tooling validation passes with recorded evidence and delegated review; no unrelated changes.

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
| 2026-12-07 | T-07-01 through T-07-03 / all acceptance criteria / V-07-01, V-07-02 | feature/clear-layers / df23f2316611358052f58567cb352179f005789b; dev baseline 4f77bb50f54a4e69d5ec53e6861efa19487d8ca5 | Under owned lock: clean install, typecheck, unit/build/dev-browser/production-browser/docs/link/Python/whitespace checks and delegated review | All pass: 27 unit, 12 dev-browser, 5 production-browser and 6 Python tests; 32 docs plus workspace contract lint clean; 30 files/101 links-inputs, zero broken. Frozen-input unit fixture proves immutability/idempotence and every retained global; shared dev/production fixture proves cancel/confirm, live stop/reset, exact timing, empty persistence/JSON, re-resetting empty state and adding layers. No source/runtime dependency changes |
| 2026-12-07 | Failed-check precondition and isolation correction | feature/clear-layers / df23f2316611358052f58567cb352179f005789b | Initial npm run test:e2e; listener inspection; PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e | Initial browser suite refused occupied 5173 (operator server), not an application test failure. Added a validated test-only port and origin-relative request assertion; full unchanged browser scope passes on 5174. Operator process is never stopped/reused; normal app localhost/5173 binding unchanged |
| 2026-12-07 | T-07-04 / V-07-03 | dev / 586c6be1f091b074bcc511ffd5ac0773912cd79e | Clean feature/worktree and unchanged dev baseline; guarded fast-forward and actual dev tip verification | Dev reached intended feature tip after full validation at df23f23. Publish final handoff/P7, detach/delete only merged owned feature and release owned lock before starting assigned Phase 8; operator app/main untouched |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No unresolved decision | Not applicable |

## 9. Handoff

- Completed: T-07-01 through T-07-03 and acceptance criteria; full combined
  validation/delegated review at df23f23 against dev 4f77bb5.
- Remaining: No unchecked Phase 7 task.
- Integration: Dev verified at 586c6be1f091b074bcc511ffd5ac0773912cd79e;
  annotate P7 on this published handoff; tested df23f23 against baseline 4f77bb5.
- Next task: Onboard the assigned GitHub Pages main-branch deployment workflow as Phase 8.
- Cleanup: After publication/tagging, detach owned workspace, delete merged owned
  feature and release lock; retain workspace and preserve operator app on 5173.
