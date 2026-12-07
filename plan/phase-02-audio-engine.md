# Phase 2 — Audio engine and sound diagnosis

| Field | Value |
|---|---|
| Phase ID | 2 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/audio-engine |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 1 |
| Dev baseline | 567e902065126883d5c2f2a5788e7fbe916255a4 |
| Last updated | 2026-12-07 |

## 1. Objective

Deliver reliable pitched click transport and isolate reported audio issue.

## 2. Scope

- In scope: deliverables and tasks below, as specified in [product contract](product-spec.md).
- Out of scope: later phases, remote deployment and unrelated template changes.
- Constraints: source layout, local-only operation, guarded-automatic integration; no speculative features.
  Operator assigned end-to-end continuation and delegated routine review. Perceptual
  listening and actual DAW checks are consolidated at the Phase 5 release gate;
  automated browser observations here never count as subjective sound acceptance.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-02-01 | Dependency 1 integrated; exclusive assignment and worktree | P1 on dev at 567e902, distinct feature in owned workspace; sequential operator assignment | No |
| D-02-02 | Product contract and Phase 0 stack decisions | Confirmed; introduce Playwright Chromium now for required real OfflineAudioContext tests rather than waiting until UI phase | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/audio/` | Audio clock transport, click synthesis, resource ownership |
| `source/tests/audio.test.ts` | Fake clock tests and offline rendering checks |
| `plan/phase-02-audio-engine.md` | Reproduction and listening evidence |

## 5. Tasks

Use one global step index s mod N for all layers and the shared radial playhead. Test coincident hits and wrap from N−1 to 0; changing N stops transport and resets playhead.

- [x] T-02-01 — Inspect legacy sound and transport; reproduce on available browser, record actual symptom or inability to reproduce. (A-02-01).
- [x] T-02-02 — Implement clock scheduler, underrun policy, async start cancellation, stop/cleanup and visual clock interface. (A-02-02).
- [x] T-02-03 — Implement click envelope, pitch, master and metronome controls; offline waveform tests and stress tests. (A-02-03).

## 6. Acceptance criteria

- [x] A-02-01 — No duplicate timers or nodes after 50 rapid start/stop cycles; Stop during resume stays stopped.
- [x] A-02-02 — Offline renders at 20/84/300 BPM and all subdivisions have finite samples, peak < 0.95, expected onset within one sample of scheduled time and silence after envelope.
- [x] A-02-03 — No catch-up burst after artificial stall; 32 coincident layers remain below clipping; browser audio observations and inability to verify the unspecified user symptom recorded. Real listening remains a required Phase 5 release check, not a claimed automated success.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled mode.
**Merged into dev** requires authorized integration and verified publication; see
[integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-02-01 | `source/` | `npm ci` then `npm run typecheck`, `npm test`, `npm run build` | Exit 0; record actual versions and results |
| V-02-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees` and `git diff --check` | No broken links or whitespace errors |
| V-02-03 | `source/` | Execute each acceptance fixture above; record expected vs actual, including manual checks where required | All criteria evidenced; missing checks block gate |
| V-02-04 | `source/` | `npx playwright install chromium` then `npm run test:e2e` | Real-browser offline audio render and lifecycle fixtures pass |

Repeat full applicable validation on the combined integration result when authorized.

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Planning only | No repository | Product contract | Implementation and tests not run |
| 2026-12-07 | T-02-01 / diagnosis | feature/audio-engine / d6bb118e11a2b40235147d484789de82de2d2188 | Static legacy inspection, lines 11–13 | Legacy uses nonzero exponential envelope endpoints, sqrt layer gain scaling, unguarded resume generation and DOM-timer visual updates. These are risks, not verified causes of the unspecified reported symptom. No symptom/device description or perceptual listening available; unable to reproduce/claim a subjective fix. Real listening tracked at Phase 5 |
| 2026-12-07 | All tasks, criteria and V-02-01 through V-02-04 | feature/audio-engine / d6bb118e11a2b40235147d484789de82de2d2188; dev 567e902 | Under owned lock: clean install, typecheck, unit/build/browser/docs/link/Python/whitespace checks; delegated code review | All pass: 10 unit tests, 2 Chromium 159 browser tests, 6 Python tests. Offline render matrix: 15 tempo/subdivision cases, 33 coincident clicks, finite samples, peak below 0.95, onset within 1 sample and zero tail. Fake-clock stall skips missed steps; 50 rapid sessions free all owned nodes/timers, pending resume cancellation stays stopped |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking technical audio-engine check; subjective listening remains a Phase 5 release requirement | Do not claim user symptom fixed |

## 9. Handoff

- Completed: Technical engine, static diagnosis, offline and lifecycle tests; all current-phase checks pass.
- Remaining: No unchecked technical Phase 2 task; subjective listening explicitly retained at release.
- Integration: Dev verified at 17f64efc39f959333c84c1acfb789901ddd9c523; tested d6bb118 against 567e902.
- Next task: Annotate P2 after handoff publication; verify Phase 3 dependency.
- Cleanup: Detach, delete merged owned feature and release owned lock; retain workspace.

External change observed during integration: main reflog records `merge dev:
Fast-forward` to `567e902`, not performed by this session. Preserve operator work;
the original bootstrap hash remains historical, not the current main value.
