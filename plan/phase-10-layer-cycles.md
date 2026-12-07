# Phase 10 — Independent layer cycles and global meter

| Field | Value |
|---|---|
| Phase ID | 10 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/layer-cycles |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 9 |
| Dev baseline | c7ef0ddb558f31242e1e438556808e3b43066228 |
| Last updated | 2026-12-07 |

## 1. Objective

Program a repeating seven-sixteenth-note layer independently inside a global 7/4
bar, with consistent preview, independent cycle indicators and correct MIDI.

## 2. Scope

- In scope: move Steps into each layer (1–64), global quarter-note meter
  (1/4–16/4, default 4/4), independent looping, layer-local overrides and accents,
  meter-aware metronome/export, bounded Fit cycles, version-2 migration and tests/docs.
- Inputs: product rhythm/MIDI/persistence contract, shared-wheel UI contract,
  model/rhythm/timeline, transport, MIDI exporter, app/persistence and relevant tests.
- Out of scope: song transcription, arbitrary beat denominators, independent tempos
  or subdivisions, audio samples, changing the two melodic factory patterns, main/push.
- Constraints: keep one shared tempo/subdivision. Seven steps at 1/16 means a 7/16
  cycle, not seven hits out of sixteen. Each ring/grid row edits its own local cycle;
  global wheel spokes/center show bar position, local playheads show cycle positions.
  Existing v2 projects migrate in memory to v3 with each layer inheriting old N;
  no automatic storage write until an edit/export. Legacy v1 remains unsupported.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-10-01 | Assignment and baseline | User confirmed repeating 7/16 pattern inside 7/4; clean owned detached workspace/dev/P9 c7ef0dd verified | No |
| D-10-02 | Time model | Meter numerator 1–16 quarter notes per bar; global subdivision unchanged. A 7-step layer at d=4 repeats four times in 7/4; differing lengths never reset at bar boundaries | No |
| D-10-03 | Compatibility | v3 stores layer.steps and beatsPerBar, no project.steps. Strict v2 validation before migration retains IDs, timing and mapping; reject ambiguous mixed schemas and invalid input | No |
| D-10-04 | Fit and integration | Fit all layer lengths (including muted), bounded LCM capped at 512 bars with explicit unavailable state. Existing guarded automatic dev integration/delegated review/descriptive P10 apply | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/domain/` | Strict v3 model, v2 migration, local resize/toggle/timeline and bounded meter-aware fit |
| `source/src/audio/transport.ts`, `source/src/midi/export.ts` | Global downbeats/bar duration and independent cycle notes, correct meter meta |
| `source/src/ui/app.ts` | Layer Steps, global time signature, local playheads/grid and safe export fit |
| `source/tests/`, `README.md`, product/UI and phase records | Exact 7/16-in-7/4, polymeter, migration, browser and regression evidence |

## 5. Tasks

- [x] T-10-01 — Specify and implement model/migration, local cycle and meter-aware audio/MIDI.
- [x] T-10-02 — Move controls and visualize local cycles without per-tick control rebuilds.
- [x] T-10-03 — Validate exact timing, compatibility and full regressions; publish delegated review.
- [x] T-10-04 — Guarded-integrate, publish handoff, annotate P10 and verify cleanup.

## 6. Acceptance criteria

- [x] A-10-01 — Each layer independently resizes, clamps hits/rotation and drops only its out-of-range overrides; accents and toggles are local. 7/16 repeats at steps 0,7,14,21 in one 7/4 bar; differing lengths continue across bars.
- [x] A-10-02 — Time signature changes bar indicators, metronome downbeats, export length and MIDI meta without changing layer patterns. Fit cycles accounts for every layer and selected meter; huge LCMs fail safely above 512 bars.
- [x] A-10-03 — Strict v2 migration preserves timing/mappings/IDs and storage until edit; v3 round trips, malformed/mixed/v1 imports preserve current state. Fresh two-layer 5:4 defaults and reset behavior remain covered.
- [x] A-10-04 — Browser dev/production exercise layer Steps, 7/4, local playheads, persistence and decoded downloads. Full validation and scoped review pass on recorded commit.

All criteria must pass before **Ready to merge**; guarded integration additionally
requires final handoff, tag and cleanup.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-10-01 | `source/` | `npm ci`; `npm run typecheck`; `npm test`; `npm run build`; `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`; `npm run test:preview`; `npm run lint:docs`; `npm audit --omit=dev` | Full tests pass, production audit zero |
| V-10-02 | root | `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check`; phase heading/schema comparison and explicit staged review | No link/schema/whitespace error |
| V-10-03 | owned worktree | Repeat full combined validation under owned integration lock, verify dev baseline, ff-only integration, P10 ancestry, clean detached workspace, feature deletion and lock release | Only dev advanced; main/operator server preserved |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-10-01 | feature/layer-cycles / c7ef0ddb558f31242e1e438556808e3b43066228 | Request clarification, status/worktree inspection | Assigned scope and isolated feature from completed dev/P9 verified |
| 2026-12-07 | T-10-01/02/03, A-10-01 through A-10-04, V-10-01/02 and combined V-10-03 | feature/layer-cycles / 60230b35ef7084c6229cad9c756cefe6a0af17c4 | All documented commands under owned integration lock; actionlint 1.7.12; [delegated review](check.md) | 39 unit, 14 dev-browser, 7 production-browser and 6 Python tests pass; install/typecheck/build/docs/106 links/schema/actionlint/whitespace and production audit pass against unchanged dev/P9 |

Development failures were resolved before final validation: outdated global-N/
selection expectations, implicit UUID typing, and the new drum fixture's assumed
default articulation. A concurrent docs lint saw a stale generated test failure
report; final sequential docs lint is clean. No failing check was bypassed.
Four known low-severity dev-only advisories remain; production audit is zero.
Listening/actual DAW and live GitHub deployment remain unverified under prior closure.

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | None | Not applicable |

## 9. Handoff

- Completed: T-10-01 through T-10-04 and all acceptance criteria.
- Remaining: None assigned. Physical listening/actual DAW and live GitHub execution
  remain unverified under prior closure, not claimed successes.
- Integration: Guarded fast-forward reached 4d47659 from unchanged dev/P9 c7ef0dd;
  final handoff publication/P10 marks completion. Main was not modified.
- Next task: Operator may promote dev. To program the requested structure, choose
  7/4, subdivision 1/16 and Steps 7 on the relevant kick/snare layers.
- Cleanup: Finalization detaches the clean owned workspace, deletes only its merged
  feature and releases its lock; post-command verification is required.
