# Phase 3 — Multitrack MIDI export

| Field | Value |
|---|---|
| Phase ID | 3 |
| Status | Ready to merge |
| Owner | session-20261207-db0a |
| Branch | feature/midi-export |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 2 |
| Dev baseline | 29cc2fa439add9b65916e9b756706840068b6b4b |
| Last updated | 2026-12-07 |

## 1. Objective

Produce DAW-ready standard MIDI from the shared event timeline.

## 2. Scope

- In scope: deliverables and tasks below, as specified in [product contract](product-spec.md).
- Out of scope: later phases, remote deployment and unrelated template changes.
- Constraints: source layout, local-only operation, guarded-automatic integration; no speculative features.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-03-01 | Dependency 2 integrated; exclusive assignment and worktree | P2 verified at dev 29cc2fa; same owned workspace, distinct feature; sequential operator assignment | No |
| D-03-02 | Product contract and Phase 0 stack decisions | Confirmed; independent midi-file decoder is test-only; no runtime MIDI dependency | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/midi/export.ts` | Type 1 SMF encoder |
| `source/tests/midi.test.ts` | Independent parser and event fixtures |

## 5. Tasks

All layer tracks use the same N-step cycle, with independent hit masks. Verify exported onset ticks against the shared grid including coincident hits and N=7 across bar boundaries; fit export at d=4 ends after 7 bars.

- [x] T-03-01 — Implement conductor and layer tracks, note durations, ordering, UTF-8 names, VLQ and chunk sizes. (A-03-01).
- [x] T-03-02 — Validate export length and mapping collision policy; implement browser download adapter. (A-03-02).
- [x] T-03-03 — Compare decoded events to shared timeline and verify boundary fixtures. (A-03-03).

## 6. Acceptance criteria

- [x] A-03-01 — Independent parser confirms Type 1, 480 PPQ, tempo, 4/4, track count, names, exact end and event pitches/channels.
- [x] A-03-02 — No hanging notes; gates, accents, triplets, manual overrides and mute/solo agree with domain; preview mode changes do not alter MIDI bytes.
- [x] A-03-03 — 512 bars and maximum configured layers export without argument-stack overflow; invalid mappings and empty selection are reported.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled mode.
**Merged into dev** requires authorized integration and verified publication; see
[integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-03-01 | `source/` | `npm ci` then `npm run typecheck`, `npm test`, `npm run build` | Exit 0; record actual versions and results |
| V-03-02 | Worktree root | `python3 -I source/_tools/links.py . --skip worktrees` and `git diff --check` | No broken links or whitespace errors |
| V-03-03 | `source/` | Execute each acceptance fixture above; record expected vs actual, including manual checks where required | All criteria evidenced; missing checks block gate |

Repeat full applicable validation on the combined integration result when authorized.

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Planning only | No repository | Product contract | Implementation and tests not run |
| 2026-12-07 | All tasks, criteria and V-03-01 through V-03-03 | feature/midi-export / ce2e4c84b62078126c2d2da48e1eac6254370f0f; dev 29cc2fa | Full combined checks under owned lock: clean install, typecheck, unit/build/browser/docs/link/Python/whitespace; delegated review | All pass: 15 unit tests, 2 Chromium tests, 6 Python tests, 90 links/inputs and zero lint issues. Independent midi-file 1.2.4 decoder verifies SMF 1/480 PPQ, tempo/time signature, UTF-8 bytes, channels/note extremes, triplet timeline, 100% gate ordering, silent tracks and preview/MIDI independence. 512 bars × 32 full layers exports/decodes without stack overflow; duplicates and empty selection rejected |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking encoder check; actual operator DAW import retained at release | Not applicable |

## 9. Handoff

- Completed: All current-phase tasks, criteria and combined checks.
- Remaining: Guarded integration and completion tag; actual DAW evidence remains at Phase 5.
- Integration: Ready to merge; tested ce2e4c8 against dev 29cc2fa.
- Next task: Integrate, publish dev handoff and annotate P3; then verify Phase 4 dependency.
- Cleanup: Owned feature/worktree; lock held through integration; browser server stopped automatically.
