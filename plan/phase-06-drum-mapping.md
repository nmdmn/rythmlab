# Phase 6 — Drum layers and grouped MIDI export

| Field | Value |
|---|---|
| Phase ID | 6 |
| Status | In progress |
| Owner | session-20261207-db0a |
| Branch | feature/drum-mapping |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 5 |
| Dev baseline | d13059a3904e014dcbb3f7d667819e6c02b002da |
| Last updated | 2026-12-07 |

## 1. Objective

Let any layer explicitly select a supplied drum articulation and export all active
drum rhythms into one named Drums track, while preserving independent melodic tracks.

## 2. Scope

- In scope: exact drum map, layer type/part controls, validated additive persistence,
  shared timeline note routing, grouped MIDI, automated tests and usage documentation.
- Out of scope: drum samples/timbres, Web MIDI, additional wheels/cycle lengths,
  changing existing projects' type automatically, external DAW verification or main promotion.
- Inputs: relevant model/timeline/MIDI/persistence portions of `product-spec.md`,
  [drum map](drum-map.md), `../source/src/domain/model.ts`, `../source/src/domain/timeline.ts`,
  `../source/src/midi/export.ts`, `../source/src/ui/app.ts` and related tests.
- Constraints: all implementation under source; pure domain modules; unchanged
  pitched-click preview, shared-cycle and mute/solo semantics; guarded automatic
  integration and delegated review remain authorized, with descriptive P6 tag.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-06-01 | Assignment, integrated dependency and ownership | User requested drum layers after P5 closure; dev/P5 d13059a verified; same clean owned workspace, distinct feature | No |
| D-06-02 | Drum octave convention | Operator explicitly confirmed C1 = MIDI 36; B0 = 35, D1 = 38, C4 = 72 | No |
| D-06-03 | Track/channel and simultaneous duplicate behavior | One Drums track on ch10 after melodic tracks; simultaneous same-part hits coalesce using max velocity/gate, preserving distinct parts and all noncoincident onsets. Melodic mapping collisions remain blocked, including collisions with effective drum notes | No |
| D-06-04 | Persistence and defaults | Add explicit kind/drumPart to schema 2; old v2 layers without fields remain melodic with their existing numeric mapping/rhythm intact. Invalid explicit fields rejected. New default layers also stay melodic until user selection; stored melodic note/channel retained when switching type | No |
| D-06-05 | Integration and verification | Existing guarded-automatic integration, delegated routine review and annotated P-tag instruction apply; physical-device/actual DAW behavior remains unverified, not claimed | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/domain/drums.ts`, `plan/drum-map.md` | All 33 supplied entries with exact MIDI numbers and unambiguous choke identifiers |
| `source/src/domain/model.ts`, `source/src/domain/timeline.ts` | Validated persisted type/part, backward-compatible normalization and resolved export mapping |
| `source/src/midi/export.ts` | One combined Drums track plus separate melodic tracks, safe coalescing and existing collision checks |
| `source/src/ui/app.ts` | Accessible Layer type / Drum part selectors, effective note/channel summary and clear pitch conventions |
| `source/tests/drums.test.ts`, browser tests | Independent decoder, persistence and actual UI/download regression coverage |
| `README.md`, product contract, PLAN and phase evidence | Accurate usage, compatibility, rules and verified handoff |

## 5. Tasks

- [ ] T-06-01 — Implement exact map, validated additive model fields and common-timeline routing.
- [ ] T-06-02 — Group drum events into one track; coalesce simultaneous same-part hits safely and preserve melodic export rules.
- [ ] T-06-03 — Add selectors and persistence/usage documentation; verify switching, duplication, invalid imports and preview distinction.
- [ ] T-06-04 — Run full combined validation, record tested commit and delegated review, guarded-integrate into dev and annotate P6.

## 6. Acceptance criteria

- [ ] A-06-01 — All 33 mappings match supplied names/pitches and confirmed MIDI numbers, including distinct choke targets; invalid type/part rejected; old v2 data preserves IDs/rhythms/numeric mappings as melodic.
- [ ] A-06-02 — Independent decoder proves exactly one Drums track on channel 10, exact note/tick/gate/velocity values, melodic track independence, mute/solo and silent-group behavior; duplicate same-part hits coalesce with balanced off/on ordering and no stuck notes.
- [ ] A-06-03 — UI exposes all choices only for drum layers, displays C1=36 and effective export note/ch10, preserves melodic settings when switched back, round-trips storage/JSON and leaves state unchanged on malformed imports. Edits stop playback; wheel/grid and pitched-click preview semantics unchanged.
- [ ] A-06-04 — Full unit, dev/production browser, build, typecheck, docs/link/schema and tooling checks pass on a recorded commit; no unverified physical audio/DAW claim; guarded integration and descriptive P6 tag verified.

All criteria must pass before **Ready to merge**. Guarded-automatic integration is
authorized; **Merged into dev** additionally requires verified publication and cleanup.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-06-01 | `source/` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build` | Exit 0; exact map/model and independent MIDI fixtures pass |
| V-06-02 | `source/` | `npm run test:e2e` then `npm run test:preview` | Selector/persistence/stop-on-edit and decoded grouped-download tests pass on dev and production build |
| V-06-03 | `source/`; root for Python/Git | `npm run lint:docs`; `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check` | Zero lint, broken links or whitespace errors; tooling tests pass |
| V-06-04 | Worktree root | Compare new phase headings/metadata/table columns to `_templates/phase.md`; verify PLAN summary, actual workspace/branch and dev ancestry; explicitly stage/review diffs and run `git diff --cached --check` | Consistent scope/schema, correct owned workspace, no unrelated/generated/secret changes |
| V-06-05 | Worktree root | Full combined validation under owned integration lock; verify dev tip and annotated P6 ancestry after handoff | No divergence or failed check ignored; main untouched; owned worktree clean/detached and lock released |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-06-01, D-06-02 | feature/drum-mapping / d13059a3904e014dcbb3f7d667819e6c02b002da | Operator drum request and octave response; branch/worktree/dev inspection | Scope assigned and C1=36 explicitly confirmed; feature starts at integrated dev/P5 in same owned workspace |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No unresolved specification decision | Not applicable |

## 9. Handoff

- Completed: Assignment, octave confirmation and verified owned workspace.
- Remaining: T-06-01 through T-06-04 and acceptance checks.
- Integration: Not started; feature from dev d13059a.
- Next task: Implement T-06-01 using the exact confirmed map.
- Cleanup: Existing owned workspace retained; no integration lock held.
