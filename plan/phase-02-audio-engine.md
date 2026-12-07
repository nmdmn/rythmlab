# Phase 2 — Audio engine and sound diagnosis

| Field | Value |
|---|---|
| Phase ID | 2 |
| Status | In progress |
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

- [ ] T-02-01 — Inspect legacy sound and transport; reproduce on available browser, record actual symptom or inability to reproduce. (A-02-01).
- [ ] T-02-02 — Implement clock scheduler, underrun policy, async start cancellation, stop/cleanup and visual clock interface. (A-02-02).
- [ ] T-02-03 — Implement click envelope, pitch, master and metronome controls; offline waveform tests and stress tests. (A-02-03).

## 6. Acceptance criteria

- [ ] A-02-01 — No duplicate timers or nodes after 50 rapid start/stop cycles; Stop during resume stays stopped.
- [ ] A-02-02 — Offline renders at 20/84/300 BPM and all subdivisions have finite samples, peak < 0.95, expected onset within one sample of scheduled time and silence after envelope.
- [ ] A-02-03 — No catch-up burst after artificial stall; 32 coincident layers remain below clipping; browser audio observations and inability to verify the unspecified user symptom recorded. Real listening remains a required Phase 5 release check, not a claimed automated success.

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

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| B-02-01 | All | Dependency and assignment pending | Operator integrates predecessor and assigns phase |

## 9. Handoff

- Completed: None — specification only.
- Remaining: All implementation tasks and acceptance checks.
- Integration: Not started.
- Next task: Assigned agent verifies dependency and worktree, then starts T-02-01.
- Cleanup: No branch, worktree or lock created.
