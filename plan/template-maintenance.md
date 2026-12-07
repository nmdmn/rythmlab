# Template maintenance — ICM conversion and policy simplification

| Field | Value |
|---|---|
| Phase ID | Not applicable — reusable template maintenance, not a project phase |
| Status | Ready to merge |
| Owner | template-maintenance-20261206 |
| Branch | Not applicable — no Git repository |
| Worktree | Not applicable — authorized in-place template maintenance |
| Dependencies | None |
| Dev baseline | Not established — no repository |
| Last updated | 2026-12-06 |

## 1. Objective

Convert the reusable template into a navigable ICM phase pipeline while preserving
its safeguards and applying the operator-approved source/worktree simplifications.
Do not initiate an actual project.

## 2. Scope

- In scope: small entry, shared rules shelf, contracts, canonical phase starter,
  compatibility pointer, link checker, documentation and revised operating policies.
- Out of scope: project initiation, Git bootstrap, application implementation,
  remote publication and merges.
- Constraints: preserve license/attribution and phase schema; verified backup before
  migration; retain existing-path navigation where outside consumers are unknown.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-M-01 | Operator authorization | Operator requested ICM conversion and all proposed source/worktree policy revisions | No |
| D-M-02 | Backup and case-folded collision check | Verified 11 original file hashes in backup; no proposed new-path collision found | No |
| D-M-03 | External consumers | Not supplied by operator; retain old phase-template path as compatibility pointer; no paths deleted without a documented replacement | No |
| D-M-04 | Source/workspace rules | Source default with documented framework-required exceptions; unique workspace IDs, optional callsigns, external worktrees and read-only/authorized maintenance exceptions | No |
| D-M-05 | Integration | Operator-controlled default; retain guarded procedure for explicitly authorized integration | No |
| D-M-06 | License | Original MIT license unchanged; upstream checker copied with its separate MIT notice | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `AGENTS.md`, `CONTEXT.md` | Small router and explicit lifecycle/adaptations |
| `_shared/` | Scoped references replacing monolithic workflow instructions |
| `_templates/phase.md`, `plan/PHASE_TEMPLATE.md` | Canonical copied starter and legacy-path pointer |
| Folder contracts | Exact inputs, process, outputs and human check for each working area |
| `source/_tools/` | Link checker, regression tests, contract and upstream notice |
| README, PLAN, Phase 0, ignore rules | Consistent revised policies; Phase 0 remains unstarted |

## 5. Tasks

- [x] T-M-01 — Verify backup/inventory and copy parity before replacing paths.
- [x] T-M-02 — Apply contracts, rules and policy revisions consistently.
- [x] T-M-03 — Run validation and record results, limitations and handoff.

## 6. Acceptance criteria

- [x] A-M-01 — Original files recoverable from a verified backup and migrated copies verified before edits.
- [x] A-M-02 — Entry is under 60 lines; routing reaches each task within two additional reads; contracts name inputs, outputs and a stop/check.
- [x] A-M-03 — Source default, workspace exceptions, optional identities and integration authorization agree across rules and Phase 0.
- [x] A-M-04 — Local path checks and regression tests pass; lint availability/result is recorded accurately.
- [x] A-M-05 — Phase metadata/headings/table schema retained; project initiation untouched; notices preserved.

**Ready to merge** means the template acceptance gate passed, not a Git merge or
completion of Phase 0. No repository exists to integrate.

## 7. Validation

All commands run from `/Users/nomad/Repository/_agentic_template`.

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-M-01 | Template root | Compare backup archive file count and SHA-256 contents against the sidecar manifest; compare pre-edit phase starter/checker copies against originals | 11 original files recover exactly; copies identical before adaptation |
| V-M-02 | Template root | `python3 -I source/_tools/links.py . --skip worktrees` | Exit 0; zero broken paths |
| V-M-03 | Template root | `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'` | All checker regression tests pass |
| V-M-04 | Template root | Compare phase and maintenance metadata fields, numbered headings and table headers with `_templates/phase.md`; manually resolve skipped template/workspace-contract links; walk every AGENTS route and review loading budgets | Schema parity, resolved links, navigable contracts and bounded context |
| V-M-05 | Template root | `markdownlint-cli2 "**/*.md" "#worktrees/**"` and `markdownlint-cli2 worktrees/CONTEXT.md`, if installed | Exit 0; otherwise explicitly record unavailable |
| V-M-06 | Template root | Review source/workspace/integration policy references in README, PLAN, Phase 0, templates and shared rules; inspect `.gitignore` with a disposable Git repository outside this workspace | Consistent defaults; internal checkout ignored, contract trackable; no actual repository created here |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-06 | T-M-01 / A-M-01 / V-M-01 | Uncommitted/no repository | `agentic-template-before-icm-20261206-144759-961017.tar.gz` in approved OpenCode temporary directory, with SHA-256 manifest | All 11 original files verified against archive contents; no case-folded new-path collision. Phase starter, checker and upstream notice copies verified byte-for-byte before adaptation |
| 2026-12-06 | T-M-02 / A-M-02, A-M-03, A-M-05 / V-M-04, V-M-06 | Uncommitted/no repository | Structural comparison and cold route review | Entry 26 lines; all routes resolve; five working contracts contain input/process/output/check sections. Both records retain the starter's metadata fields, nine numbered headings and table headers. Skipped template/workspace-contract references resolved manually. Policies and Phase 0 agree; Phase 0 remains Not started |
| 2026-12-06 | T-M-03 / A-M-04 / V-M-02 | Uncommitted/no repository | `python3 -I source/_tools/links.py . --skip worktrees` | Final run: exit 0, 19 files, 75 links/inputs checked, zero broken |
| 2026-12-06 | T-M-03 / A-M-04 / V-M-03 | Uncommitted/no repository | `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'` | Exit 0; six tests passed, including missing-link/reference failures and workspace exclusion |
| 2026-12-06 | T-M-03 / A-M-04 / V-M-05 | Uncommitted/no repository | Both documented `markdownlint-cli2` commands | Both exit 127: command not found. Lint not run; availability was optional for template maintenance, not a claimed lint pass |
| 2026-12-06 | T-M-02, T-M-03 / A-M-03, A-M-05 / V-M-01, V-M-06 | Uncommitted/no repository | Disposable Git ignore probe outside this workspace; backup/license recheck | Internal checkout path ignored (exit 0), workspace contract not ignored (exit 1). Backup hashes verified again; original LICENSE unchanged. No repository initialized here |
| 2026-12-06 | T-M-02 / A-M-02 / V-M-04 | Uncommitted/no repository | Static context byte estimate, full references plus representative Phase 0 | Integration approximately 5,607 tokens; implementation approximately 7,854 at four bytes/token before section scoping. Estimates, not tokenizer measurements; source contract now explicitly scopes README and rule sections. Future phases must budget actual implementation inputs |
| 2026-12-06 | T-M-02, T-M-03 / A-M-02 through A-M-05 / V-M-03, V-M-04, V-M-06 | Uncommitted/no repository | Final schema/policy/notice/no-bootstrap assertions and repeated regression suite | All assertions passed; six tests passed again. Canonical and maintenance schemas match, concrete skipped links resolve, no case-folded duplicates, model verdict present, Phase 0 unstarted. LICENSE, lint configuration and unrelated `.DS_Store` preserved byte-for-byte |

Backup archive:
`/private/var/folders/03/db7k34zd4kv80yrd_74g398h0000gn/T/opencode/agentic-template-before-icm-20261206-144759-961017.tar.gz`.
Its sidecar manifest is the same filename with `.tar.manifest.json` replacing `.tar.gz`.
This temporary backup should be retained elsewhere by the operator if long-term recovery is needed.

Migration homes: original AGENTS layout/licensing rules → project-layout;
planning/implementation rules → planning and source contract; roster → identities;
bootstrap → bootstrap; Git/commit rules → git-workflow; integration → integration;
Markdown/reporting → safety. The old phase-template path remains a pointer after
the verified copy. No unrelated files or stale-content candidates were deleted.
The model's structural verdict is [check.md](check.md); it is not human approval.

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking conversion issue | Not applicable |

Limitations: Markdownlint unavailable; external consumers were not supplied;
compatibility pointer retained. Outside consumers and heading anchors are not
validated by the link checker. Actual project Git/build/test validation is not
applicable to this uninitialized template.

## 9. Handoff

- Completed: ICM routing/contracts, revised source/workspace/integration policies,
  compatibility pointer, documentation, verified backup and recorded validation.
- Remaining: No unchecked maintenance task; optional lint and operator review remain
  available before adopting the template.
- Integration: Not applicable — no Git repository or project phase execution.
- Next task: Operator reviews this reusable template; actual project initiation
  remains a separate explicit assignment starting at T-00-01.
- Cleanup: No branches, worktrees, integration locks or Git repository created.
