# Git workflow — isolated implementation and coherent commits

## Workspaces and branches

- Implementation uses one owned worktree per active session. Default location:
  `<primary-checkout>/worktrees/<workspace-id>`; external layouts are supported.
  Read-only audits need no worktree. Explicit template maintenance exceptions
  follow [planning rules](planning.md).
- Inspect `git worktree list --porcelain` and branch names before creation.
  Never force checkout or reuse another session's branch/worktree. Subsequent
  features reuse the session's clean worktree, starting from current local `dev`.
- `main` is operator-controlled; `dev` is integration. Create features from current
  local `dev`, not the preceding feature. If `dev` is absent, create it from
  committed `main` without checking out or modifying `main`.
- Use `feature/<short-description>`, without phase IDs. Concurrent changes need
  distinct names. Phase ownership lives in phase documents, not branch names.
- Never modify another checkout, its index or its working-tree state. Prefer
  committed objects (`git show dev:PLAN.md`, for example) for baseline inspection.
  Necessary read-only inspection is allowed; another checkout's uncommitted state
  is never your baseline or permission to edit it.
- Read instructions and PLAN from committed `dev`; flag mismatches with the local
  plan. If prior work is missing, ask how to incorporate it. Review relevant
  committed main-only fixes and flag missing backports; never replace the baseline.
- Merge newer `dev` changes into the feature before integration. Do not
  automatically rebase or rewrite history.
- Automatically commit small coherent steps unless told not to. Review diffs and
  stage explicit files only; exclude unrelated work, secrets and generated artifacts.
- Do not push, fetch/pull, delete others' branches, remove worktrees or rewrite
  history without a request. Explicit no-commit/no-merge requests override defaults.
  Integration authorization is defined only in [integration](integration.md).

## Commit discipline

Keep commits small and single-purpose, with directly related tests and documentation.
Use `Add <description>`, `Fix <description>` or `Remove <description>` according to
primary intent. After a blank line, explain what changed, why, validation actually
performed, and limitations or blockers.

Merge commits use `Merge branch '<branch-name>'`, followed by a meaningful body
identifying source/target, changes, conflict resolution and actual validation.
Fast-forward integrations do not create a merge commit.

Run relevant checks before each commit and full documented validation before
integration. Never invent passing results or rewrite history for message formatting.
Safe partial progress may be committed with accurate blockers and handoff.
