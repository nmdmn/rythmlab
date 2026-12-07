# Phase 12 — Explicit outer global-time ring

| Field | Value |
|---|---|
| Phase ID | 12 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/global-time-ring |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 11 |
| Dev baseline | 98f6e498cd8488ba7ed2aeec9d1d763cb674862d |
| Last updated | 2026-12-07 |

## 1. Objective

Make the outer circle explicitly represent one global bar, grouped into quarter
beats and the selected subdivisions, with independent layer cycles strictly inside.

## 2. Scope

- In scope: pure wheel geometry/phase helpers, global beat arcs/ticks/labels and
  pointer, local cycle pointers, accessible descriptions, overview and tests/docs.
- Inputs: product/UI contracts, app wheel/playheads, CSS, model/subdivisions,
  transport observer semantics, existing wheel/browser/regression fixtures and README.
- Out of scope: adding meter denominators, changing audio/MIDI/schema/defaults,
  changing the shared timeline grid or merging through another checked-out dev.
- Constraints: all supported 1/4–16/4 meters and subdivisions 2/3/4/6/8. No assumption
  that every beat has four cells; triplet grouping must be literal and labeled.
  Outer ring remains visible for 0 layers and outside all 32 layers / 64 local
  steps; zoom/overview retained. Only visual attributes/text update per tick.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-12-01 | Assignment and baseline | User requested outer global-time circle and correct rendering for every supported setup; clean owned dev/P11 98f6e49 verified | No |
| D-12-02 | Time semantics | n/4 has n quarter-note groups with d subdivisions each. 7/4 at d=4 has 28 cells; global pointer wraps each bar, local pointers use absolute step modulo local N | No |
| D-12-03 | Geometry and semantics | Global arcs/ticks/beat labels outside every layer; no global spokes crossing layer rings or common-phase implication. Distinct global/local labels, active beat/cell and overview | No |
| D-12-04 | Integration | Guarded automatic dev integration/delegated session review/P12 policy remains. Primary checkout currently holds dev, so leave Ready to merge if still occupied; never switch that checkout | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `source/src/ui/wheel.ts` | Testable bounded geometry, beat/tick metadata and global/local phase calculations |
| `source/src/ui/app.ts`, `source/src/style.css` | Explicit grouped outer ring, inner editable layers, independent pointers and matching overview |
| `source/tests/` | All 80 meter/subdivision combinations, local lengths 1–64, phase/wrap, empty/dense and browser behavior |
| `README.md`, product/UI and phase records | Correct supported scope, outer/local semantics and observed evidence |

## 5. Tasks

- [x] T-12-01 — Implement grouped global ring and independent layer geometry/phase.
- [x] T-12-02 — Test supported matrix, boundary/density states, labels and no tick-time rebuild.
- [x] T-12-03 — Full combined validation and delegated review on recorded commit.
- [x] T-12-04 — Guarded-integrate if dev is available; publish handoff/P12 and verify cleanup, otherwise preserve feature with exact operator handoff.

## 6. Acceptance criteria

- [x] A-12-01 — For all 80 supported n/d combinations, outer ring has n beat segments/labels and n*d ordered ticks, exactly d per group, strong beat boundaries and correct text. 7/4 sixteenths shows 7 groups × 4 ticks.
- [x] A-12-02 — Every layer is inside the global ring, with exactly N editable markers and an independent pointer. Phase uses absolute steps for N=1..64, preserves nondivisor continuation, and resets on Stop/edits.
- [x] A-12-03 — 0 layers still show global time; 32 layers/64 steps and max 128 global cells have finite unclipped logical geometry with retained zoom/overview and 768px layout. No control/wheel rebuild per audio tick.
- [x] A-12-04 — Dev/production browser fixtures verify outer grouping, dynamic meter/subdivision changes, mute/solo/empty/dense setup, reset and phase behavior. Full regressions pass without audio/MIDI/schema change.

All criteria must pass before **Ready to merge**. Another checkout holding dev
blocks integration, not implementation acceptance; never bypass that safeguard.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-12-01 | `source/` | `npm ci`; `npm run typecheck`; `npm test`; `npm run build`; `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`; `npm run test:preview`; `npm run lint:docs`; `npm audit --omit=dev` | Full tests/build/docs pass, zero production vulnerabilities |
| V-12-02 | root | `python3 -I source/_tools/links.py . --skip worktrees`; `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`; `git diff --check`; phase heading/schema/PLAN and staged diff review | No link/schema/whitespace error or unrelated staged change |
| V-12-03 | owned worktree | Full combined checks under owned integration lock; inspect dev/worktrees; integrate ff-only only if unoccupied and baseline unchanged; verify tag/ancestry/cleanup or record exact Ready-to-merge handoff | No other checkout/main/server modified |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-12-01 | feature/global-time-ring / 98f6e498cd8488ba7ed2aeec9d1d763cb674862d | User request, status/worktree inspection | Assignment/dependency and isolated feature verified; primary checkout holds dev |
| 2026-12-07 | T-12-01/02/03, A-12-01 through A-12-04, V-12-01/02 and combined V-12-03 | feature/global-time-ring / 15255b0243ff4605a432b897f2e6004db7ce5ffc | All documented commands under owned validation lock; actionlint 1.7.12; [delegated review](check.md) | 46 unit, 16 dev-browser, 9 production-browser and 6 Python tests pass; install/typecheck/build/docs/110 links/schema/actionlint/whitespace and zero-vulnerability production audit pass against unchanged dev/P11 |
| 2026-12-07 | V-12-01/02/03, B-12-01 resolution and integration review | feature/global-time-ring / 9bb6d8fc16239059357e3e912ebb28eae3ae73b0 | Operator “merge now”; worktree/baseline inspection and all documented commands under owned integration lock | dev now unoccupied and unchanged at P11; all 77 automated tests, install/typecheck/build/docs/111 links/schema/actionlint/whitespace and production audit pass |

Production screenshot inspected at
`/private/var/folders/03/db7k34zd4kv80yrd_74g398h0000gn/T/opencode/global-time-ring-7-4.png`:
seven numbered quarter-note arcs with four ticks each, layer rings inside, separate
pointers and matching overview. Center subdivision prefix was subsequently clarified
to SUB to distinguish its ordinal from meter. Initial concurrent screenshot preview
blocked a production test startup via Vite process locking; owned preview stopped
and sequential reruns/final combined checks passed without bypassing the lock.
Four known low-severity dev-only advisories remain; production audit is zero.

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | B-12-01 resolved: operator freed dev; no other checkout modified by agent | Not applicable |

## 9. Handoff

- Completed: T-12-01 through T-12-04 and all acceptance criteria.
- Remaining: None assigned. Physical listening/actual DAW and live GitHub execution
  remain unverified under prior closure, not claimed successes.
- Integration: Guarded fast-forward reached a85d1a7 from unchanged dev/P11 98f6e49;
  final handoff publication/P12 marks completion. Main and remote were not modified.
- Next task: Operator may promote dev; no further agent phase is assigned.
- Cleanup: Finalization detaches the clean owned workspace, deletes only its merged
  feature and releases its lock; post-command verification is required.
