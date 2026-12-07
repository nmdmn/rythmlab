# Phase 9 — Five-to-four melodic defaults

| Field | Value |
|---|---|
| Phase ID | 9 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/five-four-defaults |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 8 |
| Dev baseline | 803a520e2b7e9176d9ab82e502a1e222664c3d2e |
| Last updated | 2026-12-07 |

## 1. Objective

Replace the four original factory layers with two melodic layers forming an exact 5:4 cross-rhythm: five and four
evenly spaced hits over a common 20-step cycle, without rewriting saved projects.

## 2. Scope

- In scope: default project data, fresh/factory-reset UI coverage, exact rhythm/MIDI
  fixtures, existing regression expectation updates and accurate usage documentation.
- Out of scope: changing stored projects/imports, adding independent layer lengths,
  changing meter, tempo, subdivision, export duration, reset-sequence behavior or deployment.
- Inputs: `product-spec.md` defaults/rhythm/persistence sections, shared wheel default
  labels, `../source/src/domain/model.ts`, relevant domain/MIDI/browser tests and README.
- Constraints: user explicitly requested removing the original four defaults;
  the factory project contains only Melodic 5 / Melodic 4.
  Shared N becomes 20, the least common multiple of 5 and 4, so both rhythms are even.
  All other globals remain unchanged (84 BPM, 1/16, 8-bar fixed export). Guarded
  automatic integration/delegated review/descriptive P9 tag remain authorized.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-09-01 | Assignment and dependency/workspace | Operator requested two melodic defaults in ratio 5/4; dev/P8 803a520 verified in the same clean owned workspace, distinct feature | No |
| D-09-02 | Exact ratio without per-layer lengths | Only 5-hit and 4-hit melodic layers with zero rotation over shared N=20: spacings 4 and 5 cells. User clarified “delete the four layers”; no 5/4 time-signature change | No |
| D-09-03 | MIDI/preview and persistence | New pair uses stored MIDI note 60 on distinct channels 1/2; preview pitches follow normal layer order. Only defaults()/fresh load/factory reset changes; existing v2 projects are loaded exactly, never merged with defaults | No |
| D-09-04 | Export length and integration | Existing fixed 8 bars may truncate cycles; Fit cycle yields 5 bars at sixteenths and verifies exact 5:4 totals. Existing guarded integration/review/tag policy applies; main and actual GitHub deployment untouched | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/domain/model.ts` | Two-layer factory project, shared N=20, melodic hit counts 5/4 and distinct export channels |
| Default/domain/MIDI/browser fixtures under `source/tests/` | Exact spacing/ratio and decoded MIDI checks, new/factory load coverage and saved-project preservation; existing regressions retained |
| `README.md`, product/UI contract and phase records | Correct current defaults, 5:4 vs meter distinction, Fit cycle/export and existing-project guidance |

## 5. Tasks

- [x] T-09-01 — Replace factory layers with the melodic pair, preserving all other globals apart from shared N=20.
- [x] T-09-02 — Test exact rhythms, MIDI, fresh/factory UI and persisted-project preservation; adjust explicit old factory expectations without dropping regression coverage.
- [x] T-09-03 — Run full combined validation and publish tested-commit/delegated review.
- [x] T-09-04 — After acceptance, guarded-integrate into dev, publish handoff, annotate P9 and verify cleanup.

## 6. Acceptance criteria

- [x] A-09-01 — Factory project has only two melodic layers, K=5/4, rotations zero and N=20. Masks are 10001000100010001000 and 10000100001000010000 with uniform 4/5-cell gaps; other globals unchanged and no old default layers inserted.
- [x] A-09-02 — Preview pitch assignment remains independent; pair exports as separate note-60 tracks on channels 1/2 with correct common-timeline onsets. Fit-cycle five-bar export yields 20 vs 16 notes and 4/4 meta. Original 16-step/four-layer saved projects remain exactly intact on load/import.
- [x] A-09-03 — Fresh/factory-reset UI shows two rings/20 spokes/40 cells and correct pair controls; saved projects are not overwritten. Reset sequence still empties layers at 120 BPM/1/16 while preserving N. Full existing/new validation passes on a recorded commit.

All criteria must pass before **Ready to merge**. Guarded integration is authorized;
**Merged into dev** additionally requires T-09-04 publication/tag and cleanup verification.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-09-01 | `source/` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`, `npm run test:preview`, `npm run lint:docs`, `npm audit --omit=dev` | All pass; new literal defaults/spacing/decoded MIDI and browser fixtures prove ratio and compatibility |
| V-09-02 | Worktree root | Python link checker/regression suite; actionlint command recorded in Phase 8; compare schema/PLAN; git diff --check; explicit staged review and git diff --cached --check | No broken links, workflow regression, status/schema/whitespace error or unrelated staged file |
| V-09-03 | Owned worktree | Full combined checks under owned integration lock; verify unchanged dev baseline, integrated tip/P9 ancestry, clean detached workspace and released lock | Passing work integrated into dev only; main/operator server preserved |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-09-01 through D-09-04 | feature/five-four-defaults / 803a520e2b7e9176d9ab82e502a1e222664c3d2e | Operator request, “delete the four layers” clarification, current defaults and committed dev/workspace inspection | Only two melodic defaults in ratio 5/4 assigned; exact shared 20-step interpretation stated. Remove old factory four, preserve existing saved projects |

Validation evidence: `16189c2a7ba4ab12ebcb2a2348398c8977adbf90` passes
V-09-01/02 and combined checks under V-09-03 against unchanged dev `803a520`.
32 unit, 13 dev-browser, 6 production-browser and 6 Python tests pass; install,
typecheck/build, docs lint, 104 links/inputs, actionlint, schema and production audit
pass. See [delegated review](check.md). Initial new production fixture failed from
reloading before async import completed; explicit import/persistence waits fixed
the test, followed by passing full suites. No runtime import change was needed.

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No unresolved implementation decision | Not applicable |

## 9. Handoff

- Completed: T-09-01 through T-09-04 and all acceptance checks.
- Remaining: None assigned. Listening/actual DAW and live GitHub deployment remain
  unverified under prior closure, not new implementation blockers.
- Integration: Guarded fast-forward reached 55582d4 from unchanged dev 803a520;
  final handoff publication/P9 marks completion. Main was not modified.
- Next task: Operator may promote dev; use Reset defaults to replace an existing setup.
- Cleanup: Finalization detaches the clean owned workspace, deletes only the merged
  owned feature and releases its integration lock; post-command verification is required.
