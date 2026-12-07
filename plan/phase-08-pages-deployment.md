# Phase 8 — Main-branch GitHub Pages deployment

| Field | Value |
|---|---|
| Phase ID | 8 |
| Status | Merged into dev |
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

- [x] T-08-01 — Implement workflow from verified official action metadata with pinned SHAs, versions, main guard and minimal job permissions.
- [x] T-08-02 — Test workflow structure and project/root Pages base-path builds; document setup and hosting/data implications.
- [x] T-08-03 — Run full combined validation and actionlint; publish tested-commit/delegated review.
- [x] T-08-04 — After acceptance, guarded-integrate into dev, publish handoff, annotate P8 and verify cleanup.

## 6. Acceptance criteria

- [x] A-08-01 — Workflow only deploys main, uses source Node/npm/lockfile, runs clean install/unit/build before artifact upload, and deploy job depends on successful build.
- [x] A-08-02 — Official actions pinned to verified commit SHAs; checkout credentials not persisted; build has contents/pages read only, deploy has pages/id-token write only; Pages enablement not automated; only source/dist uploaded; serialized deployment does not cancel active deployment.
- [x] A-08-03 — Pages base_path is passed safely through env to Vite --base; root and project-path builds emit correct existing assets; documented setup explains Pages Actions, main promotion/push and local-origin data isolation. No live deployment claimed.
- [x] A-08-04 — Workflow structure tests, actionlint, full unit/dev/production browser/build/typecheck/docs/link/schema/tooling checks pass on a recorded commit; operator server/main untouched.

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
| 2026-12-07 | T-08-01 / A-08-01, A-08-02 / official action verification | feature/pages-deployment / 48400038df4900d94960ad8c4ccbef596cd3bf9e | Official GitHub release/tag APIs and pinned action.yml/source metadata for checkout, setup-node, configure-pages, upload-pages-artifact and deploy-pages | Resolved pinned commit SHAs for v7.0.1/v7.2.0/v6.0.0/v5.0.0/v5.0.1 respectively. Configure-pages enablement=false only reads site metadata, supporting build pages:read. Inputs/outputs/base_path/artifact contract verified; deploy-only pages/id-token write, no persisted checkout credentials/custom secrets |
| 2026-12-07 | T-08-02, T-08-03 / all acceptance criteria / V-08-01 through V-08-04 | feature/pages-deployment / 48400038df4900d94960ad8c4ccbef596cd3bf9e; dev baseline 972ed79b1576d2f4463fa29ca227646e16c717e3 | Full combined checks under owned lock: clean install, typecheck, unit/project/root builds, isolated dev-browser, production-browser, docs/link/Python/whitespace, actionlint and production audit; delegated workflow/security/layout review | All pass: 30 unit (including 3 workflow contracts), 12 dev-browser, 5 production-browser and 6 Python tests; 33 docs plus workspace contract lint clean; 31 files/103 links-inputs, zero broken. Exact CI shell command emits /pages-check/assets and /assets paths with existing JS/CSS files; root build restored before production tests. Production audit zero; four known low dev-only linter-chain advisories unchanged |
| 2026-12-07 | V-08-03 / actionlint provenance | feature/pages-deployment / 48400038df4900d94960ad8c4ccbef596cd3bf9e | Official actionlint v1.7.12 Darwin arm64 archive and checksum verification; exact validator command above | Archive SHA-256 aba9ced2dee8d27fecca3dc7feb1a7f9a52caefa1eb46f3271ea66b6e0e6953f matches both official checksum list and release API digest; checksum-list SHA also verified. Actionlint exits 0 with no workflow errors; only optional external shellcheck disabled. No global installation performed |
| 2026-12-07 | Live execution limitation | feature/pages-deployment / 48400038df4900d94960ad8c4ccbef596cd3bf9e | Local remote inspection and scope review | No configured GitHub remote, settings mutation, main promotion/push or live deployment. README explicitly requires eligible repo, Pages Source=GitHub Actions and future operator main push/dispatch. This is a validated workflow delivery, not a claimed published site |
| 2026-12-07 | T-08-04 / integration handoff | dev / 3987cfd213263cbc1b3cc89766b116a729dac8af | Clean feature/worktree; unchanged dev baseline; guarded fast-forward and actual dev tip verification | Dev reached intended feature tip after full validation at 4840003. Publish final handoff/P8, verify tag ancestry, detach/delete only merged owned feature and release owned lock. Main/operator server and GitHub settings remain untouched |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| None | Not applicable | No blocking local workflow-authoring decision; remote execution is outside scope | Operator enables Pages/Actions and pushes main when ready |

## 9. Handoff

- Completed: T-08-01 through T-08-04, all acceptance criteria and delegated review;
  full combined validation at 4840003 against dev 972ed79 and verified dev integration.
- Remaining: No unchecked implementation phase task; actual GitHub execution remains
  unverified until the operator configures the repository and pushes/dispatches main.
- Integration: Dev verified at 3987cfd213263cbc1b3cc89766b116a729dac8af;
  annotate P8 on this published handoff; tested 4840003 against baseline 972ed79.
- Next task: No further agent phase assigned. Operator may enable Pages Actions
  and promote/push main when ready; no live result or main promotion is claimed.
- Cleanup: After publication/tagging, detach owned workspace, delete merged owned
  feature and release lock; retain workspace and preserve operator app on 5173.
