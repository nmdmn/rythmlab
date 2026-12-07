# Project implementation plan

**Project:** Euclidean Rhythm Lab
**Goal:** Local multitrack Euclidean groove composition with pitched click playback and DAW-ready MIDI export.

Start at [AGENTS.md](AGENTS.md). Detailed behavior: [product contract](plan/product-spec.md).
Phase schema and gates: [planning rules](_shared/planning.md).

## Scope and constraints

- In scope: independent layer step counts/hits/rotation on one circular sequencer, global numerator/power-of-two-denominator meter, scale-based preview, reliable Web Audio transport,
  MIDI export, local project persistence and offline runtime.
- Out of scope: backend, hosted service, VST, real instrument samples, Web MIDI and full DAW.
- Constraints: implementation in `source/`; confirmed strict TypeScript/Vite/vanilla DOM/CSS/native Web Audio,
  Vitest and later Playwright Chromium; Node 24.17.0/npm 11.13.0. MIT retained. Localhost only. Preserve template workflows.

**Integration mode:** `guarded-automatic` (operator explicitly opted in 2026-12-07
after Phase 0 acceptance). The same session is assigned Phases 1–5 sequentially,
each starting only after its predecessor is integrated. Routine acceptance review
is delegated to this session; record a model verdict in `plan/check.md`. Preserve
technical checks, integration locking and main protection. Listening/actual DAW
verification remain release evidence, not something an automated review can invent.
Operator additionally requires an annotated `P0`, `P1`, etc. tag on `dev` after each
finished phase's integration and handoff commit, with a couple of descriptive
sentences about the phase; never overwrite existing tags.
Final closure override: after disclosure of the missing physical listening/DAW
observations, operator explicitly instructed merging the final step and closing
the project. Phase 5 may close with those checks unverified (not passed); repeat
automated validation and preserve the real-device checklist as follow-up guidance.
New assignment after closure: operator requested drum-layer articulation selection
and grouped drum MIDI export; C1=36 was explicitly confirmed. Phase 6 reopens only
that scope, under the same guarded integration/review and descriptive tag policy.
Phase 7 is subsequently assigned to reset the sequence to zero layers, 120 BPM
and 1/16 notes, preserving other global settings under the same workflow.
Phase 8 adds the explicitly requested GitHub Pages build/deploy-main workflow;
local development defaults and operator control over main remain unchanged.
Phase 9 replaces the original four factory layers with only two melodic layers
in exact 5:4 rhythm over shared N=20, leaving saved projects untouched.
Phase 10 moves Steps into layers and adds global quarter-note meter, allowing
a repeating 7/16 layer inside 7/4, with safe migration of existing shared-N projects.
Phase 11 expands the bottom grid onto a shared timeline, repeating short layer
patterns for direct comparison and linked editing without changing their lengths.
Phase 12 makes the outer wheel an explicit global bar grouped by beats/subdivision,
with independent layer circles inside, tested across all supported settings.
Phase 13 replaces the meter selector with numerator/denominator number boxes and
adds exact denominators 1/2/4/8/16, retaining quarter-note BPM and independent layers.
Phase 14 sets the 5:4 melodic factory project's meter to 5/4, preserving stored projects.

## Phase summary

| Phase | Details | Dependencies | Status | Agent / branch | Verified progress | Next task | Blockers |
|---|---|---|---|---|---|---|---|
| 0 — Project initiation | [Phase 0](plan/phase-00-project-initiation.md) | None | Merged into dev | session-20261207-db0a / feature/project-initiation | Integrated 972f4dd; full validation and operator acceptance recorded | Assigned Phase 1 verifies dev and starts | None; documented dev-only audit limitation |
| 1 — Rhythm domain | [Phase 1](plan/phase-01-rhythm-domain.md) | 0 | Merged into dev | session-20261207-db0a / feature/rhythm-domain | Integrated 58149d7; ebc5ce1 fully validated | Phase 2 verifies dev and starts | None |
| 2 — Audio engine and sound diagnosis | [Phase 2](plan/phase-02-audio-engine.md) | 1 | Merged into dev | session-20261207-db0a / feature/audio-engine | Integrated 17f64ef; full technical validation passed | Phase 3 verifies dev and starts | None; listening retained at release gate |
| 3 — Multitrack MIDI export | [Phase 3](plan/phase-03-midi-export.md) | 2 | Merged into dev | session-20261207-db0a / feature/midi-export | Integrated 2483680; MIDI decoder validation passed | Phase 4 verifies dev and starts | None |
| 4 — Local web interface and persistence | [Phase 4](plan/phase-04-web-interface.md) | 3 | Merged into dev | session-20261207-db0a / feature/web-interface | Integrated d045746; full UI validation passed | Phase 5 verifies dev and starts | None |
| 5 — Release validation and operator handoff | [Phase 5](plan/phase-05-release-validation.md) | 4 | Merged into dev | session-20261207-db0a / feature/release-validation | Integrated 5307553; 54a97a0 fully validated; closure override recorded | None assigned; project closed | None; listening/actual DAW remain unverified |
| 6 — Drum layers and grouped MIDI export | [Phase 6](plan/phase-06-drum-mapping.md) | 5 | Merged into dev | session-20261207-db0a / feature/drum-mapping | Integrated c4c4afb; 4477f1b fully validated | None assigned; phase complete | None |
| 7 — Empty sequence reset | [Phase 7](plan/phase-07-sequence-reset.md) | 6 | Merged into dev | session-20261207-db0a / feature/clear-layers | Integrated 586c6be; df23f23 fully validated | Onboard assigned Pages workflow as Phase 8 | None |
| 8 — Main-branch GitHub Pages deployment | [Phase 8](plan/phase-08-pages-deployment.md) | 7 | Merged into dev | session-20261207-db0a / feature/pages-deployment | Integrated 3987cfd; 4840003 fully validated with base paths/actionlint | Operator configures Pages Actions and pushes main when ready | None; live GitHub execution unverified |
| 9 — Five-to-four melodic defaults | [Phase 9](plan/phase-09-five-four-defaults.md) | 8 | Merged into dev | session-20261207-db0a / feature/five-four-defaults | Integrated 55582d4; 16189c2 fully validated | None assigned; phase complete | None |
| 10 — Independent layer cycles and global meter | [Phase 10](plan/phase-10-layer-cycles.md) | 9 | Merged into dev | session-20261207-db0a / feature/layer-cycles | Integrated 4d47659; 60230b3 fully validated | None assigned; phase complete | None |
| 11 — Shared timeline grid | [Phase 11](plan/phase-11-shared-timeline-grid.md) | 10 | Merged into dev | session-20261207-db0a / feature/shared-timeline-grid | Integrated 7d4df30; ad79813 fully validated | None assigned; phase complete | None |
| 12 — Outer global-time ring | [Phase 12](plan/phase-12-global-time-ring.md) | 11 | Merged into dev | session-20261207-db0a / feature/global-time-ring | Integrated a85d1a7; 9bb6d8f fully revalidated | None assigned; phase complete | None |
| 13 — Numerator and denominator inputs | [Phase 13](plan/phase-13-meter-inputs.md) | 12 | Merged into dev | session-20261207-db0a / feature/meter-inputs | Integrated 51b7f20; b4d5113 fully validated | None assigned; phase complete | None |
| 14 — Five-four factory meter | [Phase 14](plan/phase-14-five-four-meter.md) | 13 | Ready to merge | session-20261207-db0a / feature/five-four-meter | b884126 fully validated; fresh/reset 5/4 and saved 4/4 pass | Guarded integration, final handoff/P14 and cleanup | None |

## Status and ownership

Follow [planning rules](_shared/planning.md) and [integration](_shared/integration.md).
All phases are sequential and were assigned to the recorded session for guarded
continuation. Phases 0–13 are integrated; Phase 14 is assigned.
Phase 5 closes by operator override with documented unverified physical/DAW checks.
No concurrent implementation was launched.

## Next milestone

Implement/validate Phase 14, guarded-integrate into dev and annotate P14.
P0–P13 remain intact.
To execute Pages deployment, the operator enables Pages Source=GitHub Actions
and promotes/pushes main (or dispatches the workflow on main). No live GitHub run
is claimed; this session does not push/promote main or change GitHub settings.
Physical listening/actual DAW checks remain
unverified under the explicit operator closure override; follow-up procedures are in
[the release checklist](plan/release-checklist.md).
No approval prompts, fabricated release evidence or agent promotion to main.

## Template provenance

[Template maintenance record](plan/template-maintenance.md) remains historical only.
