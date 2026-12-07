# Phase 8 — Main-branch GitHub Pages deployment

| Field | Value |
|---|---|
| Phase ID | 8 |
| Status | In progress |
| Owner | session-20261207-db0a |
| Branch | feature/pages-deployment |
| Worktree | /Users/nomad/Repository/_fun/euclidean_lab/worktrees/session-20261207-db0a |
| Dependencies | 7 |
| Dev baseline | 972ed79b1576d2f4463fa29ca227646e16c717e3 |
| Last updated | 2026-12-07 |

## 1. Objective

Add a GitHub Actions workflow that builds/tests main and deploys only its generated
static application to GitHub Pages, correctly handling project and root-site URLs.

## 2. Scope

- In scope: root GitHub workflow, pinned official actions/Node/npm, least-privilege
  jobs, Pages base-path build, structural workflow tests, setup documentation.
- Out of scope: agent pushing/promoting main, creating a remote, changing GitHub
  settings, executing a live deployment, backend/cloud APIs or runtime telemetry.
- Inputs: confirmed GitHub Pages choice, `../source/package.json`, `.nvmrc`,
  package lock, Vite config/build scripts, README and official Actions metadata.
- Constraints: local development defaults remain loopback-only; hosting is an
  explicit new operator-authorized exception. `.github/workflows/pages.yml` is a
  required root tooling-layout exception. Only dist assets are deployed; local
  browser project data is not uploaded or synchronized.

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-08-01 | Assignment, target and workspace | Operator requested build/deploy main and explicitly chose GitHub Pages; dev/P7 972ed79 verified in same owned workspace, distinct feature | No |
| D-08-02 | Triggers and authorization | Push to main and manual dispatch with main-only job guard; existing guarded dev integration/delegated review/descriptive P8 tag apply. This session does not push, promote main or change GitHub settings | No |
| D-08-03 | Pages setup and versions | Official Pages metadata supplies base_path; use pinned official action commits and source/.nvmrc/npm 11.13.0. Repository must enable Pages with GitHub Actions before workflow execution | No |
| D-08-04 | Live verification limits | No remote is configured locally; actual GitHub execution/Pages URL cannot be claimed. Required acceptance is local workflow/actionlint/structural/build validation, not live publishing | No |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| `.github/workflows/pages.yml` | Main-only build/test and dependent Pages deployment using OIDC, correct permissions/concurrency and dist-only artifact |
| `source/tests/pages-workflow.test.ts`, package metadata/lock | YAML structure regression checks with a pinned dev-only parser, no runtime dependency |
| `README.md`, product contract, phase/PLAN evidence | One-time GitHub setup, root/project base handling, root tooling exception and truthful live-deployment limits |

## 5. Tasks

- [ ] T-08-01 — Implement workflow from verified official action metadata with pinned SHAs, versions, main guard and minimal job permissions.
- [ ] T-08-02 — Test workflow structure and project/root Pages base-path builds; document setup and hosting/data implications.
- [ ] T-08-03 — Run full combined validation and actionlint; publish tested-commit/delegated review.
- [ ] T-08-04 — After acceptance, guarded-integrate into dev, publish handoff, annotate P8 and verify cleanup.

## 6. Acceptance criteria

- [ ] A-08-01 — Workflow only deploys main, uses source Node/npm/lockfile, runs clean install/unit/build before artifact upload, and deploy job depends on successful build.
- [ ] A-08-02 — Official actions pinned to verified commit SHAs; checkout credentials not persisted; build has contents/pages read only, deploy has pages/id-token write only; Pages enablement not automated; only source/dist uploaded; serialized deployment does not cancel active deployment.
- [ ] A-08-03 — Pages base_path is passed safely through env to Vite --base; root and project-path builds emit correct existing assets; documented setup explains Pages Actions, main promotion/push and local-origin data isolation. No live deployment claimed.
- [ ] A-08-04 — Workflow structure tests, actionlint, full unit/dev/production browser/build/typecheck/docs/link/schema/tooling checks pass on a recorded commit; operator server/main untouched.

All criteria must pass before **Ready to merge**. Guarded integration is authorized;
**Merged into dev** additionally requires T-08-04 publication/tag and cleanup verification.

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-08-01 | `source/` | `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `PLAYWRIGHT_DEV_PORT=5174 npm run test:e2e`, `npm run test:preview`, `npm run lint:docs`, `npm audit --omit=dev` | All pass; structural tests enforce main-only routing, permissions, action pins and build/artifact contract |
| V-08-02 | `source/` | `npm run build -- --base /pages-check/`; inspect generated index script/style URLs under /pages-check/ and resolve every referenced asset; `npm run build` and repeat root-asset check | Correct project and root output; restore ordinary build before production browser suite |
| V-08-03 | Worktree root | `/private/var/folders/03/db7k34zd4kv80yrd_74g398h0000gn/T/opencode/actionlint-1.7.12-p2e_ogvq/actionlint -shellcheck="" .github/workflows/pages.yml`; verify workflow action pins/inputs/outputs against official metadata | Workflow YAML/expressions/jobs valid; official action references and contracts resolve. Tool downloaded from official v1.7.12 release and SHA-256 verified; only optional external shellcheck disabled |
| V-08-04 | Worktree root | Python link checker and six regression tests; schema/PLAN comparison; `git diff --check`, explicit staged diff review and `git diff --cached --check`; full combined checks under owned integration lock | No unrelated changes, broken links, schema/status mismatch or failed check ignored; main/operator server preserved |

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| 2026-12-07 | Assignment / D-08-01 through D-08-04 | feature/pages-deployment / 972ed79b1576d2f4463fa29ca227646e16c717e3 | Operator GitHub workflow request and Pages response; clean dev/workspace inspection; official action metadata | Scope assigned and GitHub Pages confirmed; no existing .github files or remote found. Main remains operator-only; real deployment requires repository setup and a future main push |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking local workflow-authoring decision; remote execution is outside scope | Operator enables Pages/Actions and pushes main when ready |

## 9. Handoff

- Completed: Target/authorization and official action metadata confirmed.
- Remaining: T-08-01 through T-08-04 and acceptance checks.
- Integration: Not started; feature from dev 972ed79.
- Next task: Implement main-only Pages workflow and structural tests.
- Cleanup: Same owned workspace retained; no integration lock held.
