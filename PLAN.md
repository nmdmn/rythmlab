# Project implementation plan

**Project:** Euclidean Rhythm Lab
**Goal:** Local multitrack Euclidean groove composition with pitched click playback and DAW-ready MIDI export.

Start at [AGENTS.md](AGENTS.md). Detailed behavior: [product contract](plan/product-spec.md).
Phase schema and gates: [planning rules](_shared/planning.md).

## Scope and constraints

- In scope: independent hit/rotation layers on a single shared step count and circular sequencer, scale-based preview, reliable Web Audio transport,
  MIDI export, local project persistence and offline runtime.
- Out of scope: backend, hosted service, VST, real instrument samples, Web MIDI and full DAW.
- Constraints: implementation in `source/`; proposed TypeScript/Vite/native Web Audio;
  confirm stack and license in Phase 0. Localhost only. Preserve template workflows.

**Integration mode:** `operator-controlled` (default; confirm in Phase 0).

## Phase summary

| Phase | Details | Dependencies | Status | Agent / branch | Verified progress | Next task | Blockers |
|---|---|---|---|---|---|---|---|
| 0 — Project initiation | [Phase 0](plan/phase-00-project-initiation.md) | None | Not started | Unassigned | Project requirements drafted | Confirm initiation and bootstrap | Target, stack, license and assignment pending |
| 1 — Rhythm domain | [Phase 1](plan/phase-01-rhythm-domain.md) | 0 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 2 — Audio engine and sound diagnosis | [Phase 2](plan/phase-02-audio-engine.md) | 01 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 3 — Multitrack MIDI export | [Phase 3](plan/phase-03-midi-export.md) | 02 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 4 — Local web interface and persistence | [Phase 4](plan/phase-04-web-interface.md) | 03 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 5 — Release validation and operator handoff | [Phase 5](plan/phase-05-release-validation.md) | 04 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |

## Status and ownership

Follow [planning rules](_shared/planning.md) and [integration](_shared/integration.md).
All phases are sequential; do not auto-advance. No repository or application initialized here.

## Next milestone

Operator assigns Phase 0. Confirm pending decisions, bootstrap the actual target and verify
foundation; stop at Ready to merge. The draft roadmap is an input to Phase 0, not evidence of completion.

## Template provenance

[Template maintenance record](plan/template-maintenance.md) remains historical only.
