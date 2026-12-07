# Phase 6 — Drum layers and grouped MIDI export

| Field | Value |
|---|---|
| Phase ID | 6 |
| Status | Merged into dev |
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

- [x] T-06-01 — Implement exact map, validated additive model fields and common-timeline routing.
- [x] T-06-02 — Group drum events into one track; coalesce simultaneous same-part hits safely and preserve melodic export rules.
- [x] T-06-03 — Add selectors and persistence/usage documentation; verify switching, duplication, invalid imports and preview distinction.
- [x] T-06-04 — Run full combined validation and record tested commit and delegated review.
- [x] T-06-05 — After acceptance, guarded-integrate into dev, publish handoff, annotate P6 and verify cleanup.

## 6. Acceptance criteria

- [x] A-06-01 — All 33 mappings match supplied names/pitches and confirmed MIDI numbers, including distinct choke targets; invalid type/part rejected; old v2 data preserves IDs/rhythms/numeric mappings as melodic.
- [x] A-06-02 — Independent decoder proves exactly one Drums track on channel 10, exact note/tick/gate/velocity values, melodic track independence, mute/solo and silent-group behavior; duplicate same-part hits coalesce with balanced off/on ordering and no stuck notes.
- [x] A-06-03 — UI exposes all choices only for drum layers, displays C1=36 and effective export note/ch10, preserves melodic settings when switched back, round-trips storage/JSON and leaves state unchanged on malformed imports. Edits stop playback; wheel/grid and pitched-click preview semantics unchanged.
- [x] A-06-04 — Full unit, dev/production browser, build, typecheck, docs/link/schema and tooling checks pass on a recorded commit; owned workspace and delegated review verified; no unverified physical audio/DAW claim.

All criteria must pass before **Ready to merge**. Guarded-automatic integration is
authorized; **Merged into dev** additionally requires verified publication and cleanup.
Integration/P6 verification is the post-acceptance T-06-05 / V-06-05 check, not a
claim that integration already occurred before the Ready to merge gate.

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
| 2026-12-07 | T-06-01 through T-06-04 / A-06-01 through A-06-04 / V-06-01 through V-06-04 | feature/drum-mapping / 4477f1ba27873380e4ece6268d82b59af2a7e5e8; dev baseline d13059a3904e014dcbb3f7d667819e6c02b002da | Full combined validation under owned lock: clean install, typecheck, unit/build/dev-browser/production-browser/docs/link/Python/whitespace and production audit; delegated code/model/UI review | All pass: 26 unit tests, 11 dev-browser and 4 production-browser scenarios, 6 Python tests; 31 docs plus workspace contract lint clean; 29 files/100 links-inputs, zero broken. Literal fixtures cover all 33 notes; independent decoding verifies grouped drums, coalescing/retriggers, muted/silent groups, melodic collision protection and 32-layer/512-bar single-track stress. Browser downloads verify selector/state/JSON, old-v2 compatibility and stop-on-edit. No actual DAW/device success claimed |
| 2026-12-07 | Failed-check correction and source review | feature/drum-mapping / core f2d7e49, UI 4477f1b | Initial typecheck; normalized callback annotation; reviewed explicit staged code/test/doc diffs and git diff --cached --check | Initial kind literal widened to string in inferred normalized layer return; explicitly typed callback as Layer. Subsequent strict typecheck/build and every regression suite pass. No unrelated/generated/secret files staged; dependency pins unchanged |
| 2026-12-07 | T-06-05 / V-06-05 integration handoff | dev / c4c4afb2ce857934cf2275974fabff6476e9c443 | Clean feature and worktree inspection; unchanged dev baseline; git merge --ff-only feature/drum-mapping; actual dev-tip verification | Dev reached intended feature tip after full validation at 4477f1b. Current main d13059a remains untouched by this session. Publish this final handoff, annotate P6 on its dev commit and verify clean/detached workspace, merged feature deletion and owned-lock release before reporting completion |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No unresolved specification decision | Not applicable |

## 9. Handoff

- Completed: T-06-01 through T-06-05, all acceptance criteria and delegated review;
  full combined validation at 4477f1b against dev d13059a and verified dev integration.
- Remaining: No additional phase assigned. Physical-device/actual DAW behavior remains
  unverified, not claimed; no samples or alternate cycle lengths added.
- Integration: Dev verified at c4c4afb2ce857934cf2275974fabff6476e9c443;
  descriptive P6 is annotated on this published dev handoff commit.
- Next task: None assigned; stop at this phase boundary.
- Cleanup: After publication/tagging, detach owned workspace, delete only the merged
  owned feature and release owned lock; retain workspace. Test servers are stopped.
