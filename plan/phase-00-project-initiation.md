# Phase 0 — Project initiation

| Field | Value |
|---|---|
| Phase ID | 0 |
| Status | Merged into dev |
| Owner | session-20261207-db0a |
| Branch | feature/project-initiation |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | None |
| Dev baseline | f8898a39b913082adb12d22b029e51a97dc575be |
| Last updated | 2026-12-07 |

## 1. Objective

Turn this template into an accurately documented project foundation: agreed scope,
an appropriate skeleton, a populated human-facing README, detailed implementation
phases, and an isolated agent workspace with verified Git history.

## 2. Scope

- In scope: project definition, stack decisions, minimal scaffolding, README completion,
  project-specific planning, repository initialization when needed, branches and the
  initiating agent's worktree.
- Out of scope: implementing later product features, remote publication, production
  deployment, and agent promotion of `dev` to `main`.
- Constraints: no assumed stack or requirements; implementation defaults to
  `source/` with documented framework-required exceptions. Workspace knowledge and
  execution records use their ICM homes. Keep the root clean; default local
  workspaces use `worktrees/`, while established external layouts are supported.
  Keep the provided MIT license unless the operator chooses a replacement; preserve
  applicable attribution, existing files and repository history. Bootstrap access
  follows [the bootstrap contract](../_shared/bootstrap.md).

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-00-01 | Operator assigns initiation and confirms target directory | Operator assigned “p0” and approved foundation in `/Users/nomad/Repository/_fun/euclidean_lab` on 2026-12-07 | No |
| D-00-02 | Purpose, audience, scope, constraints and initial success criteria | Operator approved existing product and shared-wheel UI contracts; local composition instrument for THALL/progressive metal; Phase 0 is foundation only | No |
| D-00-03 | Stack, source layout, tool versions and validation approach | Approved strict TypeScript, Vite, vanilla DOM/CSS, native Web Audio, Vitest and later Playwright Chromium; all tooling under `source/`. Node 24.17.0 LTS/npm 11.13.0; TypeScript 7.0.2, Vite 8.4.1, Vitest 5.1.2, markdownlint-cli2 0.24.2 pinned with lockfile. Phase 0 uses smoke tests; browser integration suite begins in Phase 4 | No |
| D-00-04 | Repository state and initial committed baseline | No repository or parent repository existed. Authorized `git init -b main`; explicit 36-file supplied baseline committed as `f8898a39b913082adb12d22b029e51a97dc575be`; `dev` created from it | No |
| D-00-05 | Unique workspace ID, exclusive phase ownership and workspace location | `session-20261207-db0a` owns Phase 0 on `feature/project-initiation` in the worktree above; session `ses_db0a77eb5ffeQi0UgTyKq4dZEP`; title `session-20261207-db0a@Euclidean Rhythm Lab` | No |
| D-00-06 | License, attribution, copyright years and distribution expectations | Operator confirmed existing MIT, Ádám Faragó 2026; unchanged supplied current-year notice; preserve Jake Van Clief 2026 MIT tool notice. No remote publication or distribution in Phase 0 | No |
| D-00-07 | Integration mode and authorization | Initially operator-controlled; operator subsequently explicitly enabled guarded-automatic integration, delegated routine acceptance review and assigned sequential continuation through Phase 5 on 2026-12-07. Main remains operator-only | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `README.md` | Actual purpose, layout, prerequisites, setup, configuration, build, run, validation and architecture; explained exclusions where not applicable |
| `LICENSE` | Confirmed MIT license or operator-chosen replacement; correct attribution and justified copyright years, with required upstream notices preserved |
| `PLAN.md` | Actual project scope, ordered implementation phases, dependencies, assignments and next milestone |
| `plan/phase-00-project-initiation.md` | Completed initiation record with verified evidence and handoff |
| `plan/phase-<id>-<short-description>.md` | Each planned phase follows the mandatory template and has a concrete acceptance gate |
| `.gitignore` | `/worktrees/*` and `!/worktrees/CONTEXT.md` preserve the contract while ignoring actual internal workspaces; appropriate generated/secret-file ignores |
| `source/` and documented tooling-required exceptions | Minimal agreed implementation skeleton, including tests and supporting assets, with no speculative features |
| Project root | Entry/project documentation, ICM shelves/records, license notices and essential tooling metadata; exceptions documented in README |
| Git repository | Committed `main` baseline, preserved or newly created `dev`, feature branch and named agent worktree |

## 5. Tasks

- [x] T-00-01 — Confirm initiation, target, scope, ownership and integration mode with the operator; resolve D-00-01, D-00-02 and D-00-07.
- [x] T-00-02 — Agree stack, source default and any framework-required exceptions, tool versions and verification strategy; resolve D-00-03. Ask the operator to consider whether the default MIT license suits the project. Record confirmation or an explicit override; if overridden, update `LICENSE` and the README to state the actual chosen license without override instructions. Preserve applicable attribution and review/update copyright years as warranted; resolve D-00-06 and record the decisions.
- [x] T-00-03 — Inspect whether the target belongs to an existing repository. For a new repository, initialize `main`, create safe ignore rules and commit explicit baseline files under the bootstrap exception. For an existing one, use its committed baseline; ask if required branches/history are missing. Record the initial `main` hash.
- [x] T-00-04 — Inspect branches and worktrees, reserve a unique workspace ID (callsign optional), create `dev` only if absent, and create a distinct feature/owned worktree from current `dev`. Use the default internal path or preserve an established external layout. Move the actual session working directory there; record ID, title or client limitation, path, branch and starting `dev` commit separately.
- [x] T-00-05 — In the owned worktree, create the agreed minimal skeleton under `source/` by default, documenting framework-required exceptions and reasons in README. Preserve ICM contracts and appropriate ignore rules, including `/worktrees/*` and `!/worktrees/CONTEXT.md` for internal checkouts. Use `.gitkeep` only for truly empty required directories. Keep the root clean; do not implement later features.
- [x] T-00-06 — Populate every project-specific README section with accurate information, exact commands or explained exclusions. Link the actual `LICENSE` and describe the confirmed project license and attribution. Distinguish a missing capability from a genuinely inapplicable step.
- [x] T-00-07 — Populate the project overview and create the detailed implementation phase documents. Define dependencies, scope, gates, commands and explicit parallel assignments if any.
- [x] T-00-08 — Run V-00-01 through V-00-06, record actual evidence, and commit small coherent steps under [the Git workflow](../_shared/git-workflow.md).
- [x] T-00-09 — Publish **Ready to merge** after the acceptance gate and stop for operator integration by default. If explicitly authorized, use the guarded integration contract. After integration, verify the integrated commit and publish **Merged into dev** in both planning documents. Clean up only as authorized; stop at the phase boundary.

No source-layout exceptions are required. The supplied root Markdown lint policy and
ignore metadata remain intentional repository-level configuration. Later phase
dependencies are normalized to their actual numeric Phase IDs; no later phase is
assigned or executed during initiation.

## 6. Acceptance criteria

- [x] A-00-01 — Requirements and blocking decisions are resolved and documented without invented project details.
- [x] A-00-02 — The agreed skeleton follows the source default or documented framework-required exceptions. ICM documentation and records remain separate from implementation; root metadata exceptions are documented. README project placeholders are replaced by verified information or explained exclusions, with runnable commands for supported operations.
- [x] A-00-03 — Every planned phase has a linked detail document conforming to `_templates/phase.md`; summary statuses, ownership and dependencies agree.
- [x] A-00-04 — The actual session works in its owned worktree on a feature created from the recorded `dev` baseline. Workspace ID, responsibility, path and branch are recorded separately. Internal checkouts are ignored while the workspace contract remains trackable; external layouts are recorded explicitly.
- [x] A-00-05 — `main` still points to its recorded initial baseline; existing history and other sessions' worktrees are untouched.
- [x] A-00-06 — Required checks pass with recorded evidence; unsupported or unavailable required checks remain blockers, not invented successes.
- [x] A-00-07 — The operator's license choice is recorded, README links the correct license, applicable upstream notices are preserved, and copyright years match verified authorship dates.
- [x] A-00-08 — Integration mode is confirmed and matches PLAN. No automatic integration occurs without explicit authorization.

All criteria must pass before **Ready to merge**. Stop there in operator-controlled
mode. **Merged into dev** additionally requires verified authorized integration
and publication of handoff metadata.

## 7. Validation

Run from the initiating agent's actual worktree after bootstrap, unless stated otherwise.
Resolve project-specific validation commands during T-00-02 and T-00-06, before the gate. Proposed scripts in `source/`: `npm ci`, `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`, `npm run preview`; add `npm run test:e2e` in Phase 4. Phase 0 must create minimal working scripts and verify only applicable commands.

Resolved V-00-05 commands in `source/`: `npm ci`, `npm run typecheck`, `npm test`,
`npm run build`, `npm run lint:docs`, `npm run dev`, `npm run preview`. Dev/preview
are persistent servers: verify HTTP success and rendered foundation heading/status
at 127.0.0.1:5173/4173, inspect loopback listeners and stop only this session's server
processes after testing. Probe strict-port refusal while the respective port is occupied.
Root checks additionally include
`python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`.
No audio, domain, MIDI or persistence acceptance is claimed by this foundation test.

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-00-01 | Agent worktree | Run `git worktree list --porcelain`, `git branch --show-current` and `git rev-parse --show-toplevel`; compare with phase metadata and the session's working directory | Correct named worktree and exclusive feature branch; session is not operating at the primary root |
| V-00-02 | Agent worktree; internal path check at its recorded primary checkout using `git -C` | Run `git rev-parse main dev` and `git merge-base --is-ancestor <recorded-dev-baseline> HEAD`; substitute the recorded hash. For an internal worktree run `git -C <primary-checkout> check-ignore --no-index <actual-relative-worktree-path>`; substitute recorded paths. Run `git ls-files --cached --others --exclude-standard -- worktrees/CONTEXT.md` in the owned worktree | `main` matches initial baseline; baseline is an ancestor (exit 0); actual internal checkout is ignored (exit 0), or external-path exclusion is recorded as not applicable; contract is trackable |
| V-00-03 | Agent worktree | Compare phase metadata, numbered headings and table columns against `_templates/phase.md`; run `python3 -I source/_tools/links.py . --skip worktrees`; manually resolve links in the skipped workspace contract and concrete template references; compare IDs/statuses/owners with PLAN | Consistent schema and overview; no broken local documentation links |
| V-00-04 | Agent worktree | Compare README with the actual skeleton and agreed decisions; inspect layout for undocumented source exceptions, root metadata, remaining project placeholders and limitations; compare README, LICENSE, upstream notices and D-00-06; compare integration mode against D-00-07 and PLAN | Accurate documentation, justified layout exceptions, consistent license/attribution/years and integration authorization; no unresolved project placeholders masquerading as implementation |
| V-00-05 | Directories specified in README | Execute every applicable exact setup/build/run/validation command documented in README; add the concrete command list here during initiation | Reproducible documented results; no required check skipped; explained exclusions for genuinely inapplicable operations |
| V-00-06 | Agent worktree | Run `git diff --check`, then after explicit staging run `git diff --cached --check`; inspect `git diff --cached` and `git status --short` before committing | No whitespace errors, unrelated files, secrets or generated artifacts staged |

Before integration, repeat the complete applicable validation on the combined result
and record its tested commit and `dev` baseline as required by
[the integration contract](../_shared/integration.md).

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| Not started | All project-initiation tasks | No repository established by this template | None | Project initiation has not run; template authoring is not project acceptance evidence |
| 2026-12-07 | T-00-01, T-00-02 / A-00-01, A-00-07, A-00-08 | Uncommitted/no repository at confirmation | Operator question responses; LICENSE and upstream notice review | Target, existing scope/UI contract, stack/source layout and operator-controlled mode approved; existing MIT explicitly confirmed. Supplied 2026 notices preserved; current-year initiation adds no replacement copyright |
| 2026-12-07 | T-00-03 / A-00-05 | main / f8898a39b913082adb12d22b029e51a97dc575be | `git rev-parse --show-toplevel` before initialization; safe-file inventory/secret-pattern and symlink checks; explicit baseline staging and diff review | No repository or parent repository existed; no matching secrets or symlinks found. Authorized baseline contains 36 supplied files. Main remains at initial hash |
| 2026-12-07 | T-00-04 / A-00-04 / V-00-01, V-00-02 | feature/project-initiation / f8898a39b913082adb12d22b029e51a97dc575be | Worktree, branch, top-level, main/dev hashes, baseline ancestry, primary-checkout ignore and contract-trackability commands | Session moved to owned worktree; title set; feature from dev baseline, ancestry exit 0. Main/dev both initial baseline; internal path ignored, contract trackable; no shared exclude needed |
| 2026-12-07 | T-00-05 through T-00-07 / A-00-02, A-00-03 / V-00-03, V-00-04 | feature/project-initiation / uncommitted atop f8898a3 | Skeleton/README/license/layout review; schema/summary comparison of all six phase files, concrete template/workspace links; link checker | Minimal DOM foundation only; no source-layout exceptions or speculative features. All six phase schemas, owners, statuses and dependency summaries match; concrete skipped references resolve. 26 files, 89 links/inputs, zero broken |
| 2026-12-07 | V-00-05 | feature/project-initiation / uncommitted atop f8898a3 | `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `npm run lint:docs`; Python checker regression suite | All exit 0; one foundation test, six Python tests; Vite build succeeds. Markdown lint: 28 files plus separately checked workspace contract, zero issues. First lint run found two pre-existing historical-verdict formatting errors; fixed blank line and narrowly disabled MD041 for required verdict-first format, preserving root policy |
| 2026-12-07 | V-00-05 | feature/project-initiation / uncommitted atop f8898a3 | Dev/preview scripts, curl, Chromium DOM/resource inspection and `lsof -nP -iTCP:5173 -iTCP:4173 -sTCP:LISTEN` | Both pages render expected heading/status. macOS 27.2.1 / Chromium 158.0.0.0. Only loopback listeners at 127.0.0.1:5173/4173; preview has two local built resources, zero external resources. Initial browser favicon 404 removed with inline empty icon |
| 2026-12-07 | V-00-05 | feature/project-initiation / uncommitted atop f8898a3 | Duplicate dev/preview starts, then `npm run dev -- --bypass-lock` and `npm run preview -- --bypass-lock` while owned servers listen | Duplicate project starts rejected by Vite command lock. With command-lock bypass solely for port testing, strict-port probes reject occupied 5173/4173 with expected exit 1; neither falls back nor disturbs owned server |
| 2026-12-07 | Dependency audit limitation | feature/project-initiation / uncommitted atop f8898a3 | `npm audit --json`; `npm audit --omit=dev` | Full audit exit 1: four low-severity advisories in dev-only markdownlint/KaTeX chain (GHSA-238p-pmpm-9mq7); production audit exit 0, zero vulnerabilities. Documented; no forced downgrade or override. Not a required Phase 0 acceptance check |
| 2026-12-07 | T-00-08 / V-00-01 through V-00-06 | feature/project-initiation / 978bea9be25ae83e842b852db6e2c811ddec5135; dev baseline f8898a39b913082adb12d22b029e51a97dc575be | Repeated clean `npm ci`, typecheck, test, build, docs lint, links, Python tests, Git identity/ancestry/status/diff checks, fresh dev/preview starts and Chromium DOM/resource checks | All applicable technical checks pass on committed foundation; one Vitest test and six Python tests; 26 files/90 local links/inputs, zero broken; lint zero issues. Fresh browser tabs render expected foundation with local resources only. Both listeners loopback-only. Clean worktree after tests; main/dev unchanged. Human acceptance review is still required |
| 2026-12-07 | V-00-06 | feature/project-initiation / 978bea9be25ae83e842b852db6e2c811ddec5135 | Explicit staging, `git diff --cached --check`, staged code/document review, lockfile source/integrity assertion and `git status --short` before foundation commit | 22 scoped files committed, no whitespace errors or unrelated/generated/secret files staged. All 173 locked package records dev-only, npm registry HTTPS URLs and SHA-512 integrity; package/lock direct dependency pins agree |
| 2026-12-07 | T-00-09 / A-00-01 through A-00-08 | feature/project-initiation / tested foundation 978bea9be25ae83e842b852db6e2c811ddec5135 | Operator Phase 0 review response: “Accept Phase 0” | Human acceptance gate approved after presentation of tested commit, README, detailed phase evidence and audit limitation. Ready to merge authorized; no integration or Phase 1 assignment. T-00-09 complete at default stop; post-integration verification remains deferred until separate authorization |
| 2026-12-07 | Acceptance publication and cleanup | feature/project-initiation / uncommitted metadata-only update atop tested 978bea9 | Repeated docs lint, links, phase-schema/summary checks and `git diff --check`; targeted TERM of owned validation server PIDs 64325/64326; listener inspection | All metadata checks pass; 26 files/90 local links/inputs, zero broken; lint zero issues; all six phase summaries consistent. Owned servers stopped intentionally (exit 143); neither port has a listener. Application and validation inputs unchanged from tested commit |
| 2026-12-07 | Guarded integration validation | feature/project-initiation / 0e74c12324b8898ecc37277a0d78fb66364602e0; dev baseline f8898a39b913082adb12d22b029e51a97dc575be | Under owned integration lock: clean install, typecheck, unit tests, build, docs lint, links, Python tests and whitespace; dev ancestry verified | All pass: 1 Vitest / 6 Python tests, 90 links, zero lint issues; no divergence. Prior browser evidence remains applicable to unchanged app. Authorized for fast-forward integration |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking Phase 0 acceptance issue; documented dev-only audit limitation remains | Operator controls any future integration |

## 9. Handoff

- Completed: T-00-01 through T-00-09 and A-00-01 through A-00-08; foundation validated
  at `978bea9`, human acceptance recorded, Ready to merge published.
- Remaining: No unchecked Phase 0 implementation or acceptance task. Authorized
  integration and post-integration publication are separate pending operations.
- Integration: Not authorized; main/dev unchanged at supplied baseline.
- Next task: Operator authorizes integration of `feature/project-initiation` into `dev`
  if desired. Repeat full applicable validation under the integration contract first;
  verify integrated commit and publish Merged into dev afterward. Do not start Phase 1.
- Cleanup: Owned feature and worktree retained; no integration lock created. Both
  owned validation servers stopped and ports verified free; no unrelated process touched.

Subsequent authorization (2026-12-07): operator requested automatic dev integration
without further acceptance prompts and assigned continuation through the roadmap.
This supersedes the pending-authorization handoff above, not historical evidence.
Next: guarded Phase 0 integration, then Phase 1 in the same owned workspace.

Integration completed: dev fast-forwarded to `972f4dd1c051e4e20a8b8236802db0a5a671bc14`
after full combined validation at `0e74c12` and metadata-only evidence publication.
Main remains `f8898a3`. Publish this handoff, annotate `P0` on the resulting dev
commit, detach, delete only the merged owned feature and release the owned lock.
Next assigned task: Phase 1 verifies committed dev and starts T-01-01. Previous
pending-authorization handoff paragraphs are historical and superseded.
