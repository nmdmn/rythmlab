# Project implementation plan

**Project:** Euclidean Rhythm Lab
**Goal:** Local multitrack Euclidean groove composition with pitched click playback and DAW-ready MIDI export.

Start at [AGENTS.md](AGENTS.md). Detailed behavior: [product contract](plan/product-spec.md).
Phase schema and gates: [planning rules](_shared/planning.md).

## Scope and constraints

- In scope: independent hit/rotation layers on a single shared step count and circular sequencer, scale-based preview, reliable Web Audio transport,
  MIDI export, local project persistence and offline runtime.
- Out of scope: backend, hosted service, VST, real instrument samples, Web MIDI and full DAW.
- Constraints: implementation in `source/`; confirmed strict TypeScript/Vite/vanilla DOM/CSS/native Web Audio,
  Vitest and later Playwright Chromium; Node 24.17.0/npm 11.13.0. MIT retained. Localhost only. Preserve template workflows.

**Integration mode:** `operator-controlled` (operator confirmed 2026-12-07).

## Phase summary

| Phase | Details | Dependencies | Status | Agent / branch | Verified progress | Next task | Blockers |
|---|---|---|---|---|---|---|---|
| 0 — Project initiation | [Phase 0](plan/phase-00-project-initiation.md) | None | Ready to merge | session-20261207-db0a / feature/project-initiation | Foundation 978bea9 validated; operator accepted Phase 0 | Operator authorizes integration if desired | None; documented dev-only audit limitation |
| 1 — Rhythm domain | [Phase 1](plan/phase-01-rhythm-domain.md) | 0 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 2 — Audio engine and sound diagnosis | [Phase 2](plan/phase-02-audio-engine.md) | 1 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 3 — Multitrack MIDI export | [Phase 3](plan/phase-03-midi-export.md) | 2 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 4 — Local web interface and persistence | [Phase 4](plan/phase-04-web-interface.md) | 3 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |
| 5 — Release validation and operator handoff | [Phase 5](plan/phase-05-release-validation.md) | 4 | Not started | Unassigned | Specification drafted | Verify dependency and assignment | Predecessor not integrated |

## Status and ownership

Follow [planning rules](_shared/planning.md) and [integration](_shared/integration.md).
All phases are sequential; do not auto-advance. Phase 0 owns the initial skeleton only;
later phases remain unassigned and blocked on integrated predecessors.

## Next milestone

Phase 0 is accepted and Ready to merge. Integration requires separate operator
authorization and combined-result validation; Phase 1 is not assigned. The draft roadmap
is not evidence of later implementation.

## Template provenance

[Template maintenance record](plan/template-maintenance.md) remains historical only.
