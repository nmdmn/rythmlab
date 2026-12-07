# Phase 13 — Numerator and denominator meter inputs

| Field | Value |
|---|---|
| Phase ID | 13 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/meter-inputs |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 12 |
| Dev baseline | 6c0eaeb2b4027e8dd6b0d0498e6b34afc9482122 |
| Last updated | 2026-12-07 |

## 1. Objective

Replace the quarter-note-meter selector with two numeric inputs, supporting
denominators 1/2/4/8/16 accurately in the clock, wheel, grid, metronome and MIDI.

## 2. Scope

- In scope: numerator (existing 1–16 range) and denominator inputs; exact rational
  meter durations; v4 schema and strict v2/v3 migrations; global visualization,
  independent metronome scheduling, MIDI signature/end times, bounded fit/grid and tests/docs.
- Inputs: product/UI contracts, model/rhythm/timeline, transport, MIDI exporter,
  app/wheel/grid helpers, existing browser/domain/audio/export/persistence tests and README.
- Out of scope: denominator 3 (explicitly withdrawn), arbitrary denominators,
  changing quarter-note BPM/layer subdivision/patterns/default groove, compound
  dotted-beat grouping presets, main/push or changing another checkout.
- Constraints: default remains 4/4; numerator range remains 1–16. Layer subdivision
  remains steps per quarter, never silently quantize a bar to whole layer steps.
  Outer timing ticks use the common beat/subdivision lattice where necessary;
  distinguish alignment ticks from actual layer-step onsets and preserve phase across bars.
  Grid windows span complete bars and integer layer steps (at most 512 columns).

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-13-01 | Assignment and baseline | User confirmed denominator 3 was a mistake; allowed 1,2,4,8,16. Clean owned workspace/dev/P12 6c0eaeb verified | No |
| D-13-02 | Time semantics | n/d lasts n*4/d quarter notes; BPM remains quarter-note BPM. Metronome clicks denominator units, accents numerator wraps. Local patterns continue on their original subdivision clock | No |
| D-13-03 | Nonaligned subdivisions | Use integer common timing lattice for wheel; audio beat cursor independent of layer-step cursor. Grid aligns multiple bars if needed; MIDI clips final notes to exact end, including partial layer steps | No |
| D-13-04 | Persistence and integration | v4 explicitly stores denominator; valid v2/v3 normalize to denominator 4 in memory, no storage write on load. Guarded dev integration/delegated review/P13 apply; defer if primary checkout still holds dev | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/domain/model.ts`, `meter.ts`, `rhythm.ts` | Strict v4 meter/migration, exact durations/common lattice/phase and rational fit |
| `source/src/audio/transport.ts`, `source/src/midi/export.ts` | Independent denominator-beat cursor, exact bar duration/signature/end clipping |
| `source/src/ui/` and CSS as required | Two validated number boxes, exact outer clock/labels/onsets and aligned bounded grid |
| `source/tests/`, README, product/UI/phase records | All 400 supported meter/subdivision combinations and compatibility/regression evidence |

## 5. Tasks

- [x] T-13-01 — Implement meter model, v4 migration and exact timing/export.
- [x] T-13-02 — Implement two numeric inputs and accurate nonaligned visualization/grid.
- [x] T-13-03 — Validate full supported matrix, audio/MIDI/compatibility and full regressions; publish review.
- [x] T-13-04 — Guarded-integrate if available, publish handoff/P13 and cleanup; otherwise preserve Ready-to-merge feature.

## 6. Acceptance criteria

- [x] A-13-01 — Separate numeric numerator/denominator boxes, numerator 1–16, denominator only 1/2/4/8/16; invalid edits/imports preserve state and all defaults remain musically unchanged.
- [x] A-13-02 — All 400 meter/subdivision combinations have exact n*4/d-quarter duration, correct denominator beat groups and exact layer onsets/phases. Fractional-step bars/triplets neither truncate nor reset local cycles.
- [x] A-13-03 — Metronome beats use denominator units independently of layer steps; MIDI meta denominator/exponent, click metadata and track ends are exact with balanced clipped notes. Fit/grid handle rational durations safely.
- [x] A-13-04 — v2/v3 migrate to 4/4 or original n/4 preserving notes/IDs/overrides/timing without writes on load; v4 round-trips and rejects mixed/invalid schemas. Dev/production browser and full regressions pass on a recorded commit.

All criteria must pass before **Ready to merge**. Integration requires unoccupied
dev or operator integration; never change another checkout to bypass the gate.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-13-01 | `source/` | `npm ci`; `npm run typecheck`; `npm test`; `npm run build`; `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`; `npm run test:preview`; `npm run lint:docs`; `npm audit --omit=dev` | Full tests/build/docs pass, zero production vulnerabilities |
| V-13-02 | root | `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check`; phase heading/schema/PLAN and staged diff review | No link/schema/whitespace error or unrelated staged change |
| V-13-03 | owned worktree | Full combined checks under owned integration lock; inspect dev/worktrees; integrate ff-only only if unoccupied and baseline unchanged; verify tag/ancestry/cleanup or exact Ready-to-merge handoff | No other checkout/main/server modified |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-13-01 | feature/meter-inputs / 6c0eaeb2b4027e8dd6b0d0498e6b34afc9482122 | User correction and status/worktree inspection | Assigned scope/dependency/owned feature verified; primary checkout holds dev |
| 2026-12-07 | T-13-01/02/03, A-13-01 through A-13-04, V-13-01/02 and combined V-13-03 | feature/meter-inputs / b4d5113dbb880ae671b47ed062a65e3f32828739 | All documented commands under owned validation lock; actionlint 1.7.12; [delegated review](check.md) | 52 unit, 17 dev-browser, 10 production-browser and 6 Python tests pass; install/typecheck/build/docs/112 links/schema/actionlint/whitespace and zero-vulnerability production audit pass against unchanged dev/P12 |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | B-13-01 resolved: primary checkout now holds main; no other checkout modified by agent | Not applicable |

## 9. Handoff

- Completed: T-13-01 through T-13-04 and all acceptance criteria.
- Remaining: None assigned. Physical listening/actual DAW and live GitHub execution
  remain unverified under prior closure, not claimed successes.
- Integration: Guarded fast-forward reached 51b7f20 from unchanged dev/P12 6c0eaeb;
  final handoff publication/P13 marks completion. Main and remote were not modified.
- Next task: Operator may promote dev; no further agent phase is assigned.
- Cleanup: Finalization detaches the clean owned workspace, deletes only its merged
  feature and releases its lock; post-command verification is required.
