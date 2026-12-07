# Phase 2 — Audio engine and sound diagnosis

| Field | Value |
|---|---|
| Phase ID | 2 |
| Status | Not started |
| Owner | Unassigned |
| Branch | Unassigned |
| Worktree | Unassigned |
| Dependencies | 01 |
| Dev baseline | Not established |
| Last updated | 2026-12-07 |

## 1. Objective

Deliver reliable pitched click transport and isolate reported audio issue.

## 2. Scope

- In scope: deliverables and tasks below, as specified in [product contract](product-spec.md).
- Out of scope: later phases, remote deployment and unrelated template changes.
- Constraints: source layout, local-only operation, operator-controlled integration; no speculative features.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-02-01 | Dependency 01 integrated; exclusive assignment and worktree | Pending verification | Yes |
| D-02-02 | Product contract and Phase 0 stack decisions | Proposed contract; confirm integrated decisions before work | Yes |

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
- [ ] A-02-03 — No catch-up burst after artificial stall; 32 coincident layers remain below clipping; manual audio observation recorded, user symptom not falsely marked fixed.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled mode.
**Merged into dev** requires authorized integration and verified publication; see
[integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-02-01 | `source/` | `npm ci` then `npm run typecheck`, `npm test`, `npm run build` | Exit 0; record actual versions and results |
| V-02-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees` and `git diff --check` | No broken links or whitespace errors |
| V-02-03 | `source/` | Execute each acceptance fixture above; record expected vs actual, including manual checks where required | All criteria evidenced; missing checks block gate |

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
