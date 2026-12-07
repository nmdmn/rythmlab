# Bootstrap — initiate only an explicitly assigned actual project

## Authorization

Template maintenance is not project initiation. Begin Phase 0 only when the operator
assigns an actual project and confirms the target. Read
[Phase 0](../plan/phase-00-project-initiation.md), agree scope, licensing,
source-layout exceptions and the integration mode. The default mode is
`operator-controlled`; guarded automatic integration requires explicit opt-in
recorded in PLAN and Phase 0.

## Procedure

1. Inspect the confirmed target, including whether it belongs to a parent Git
   repository. Preserve files, history and existing worktree layout. Never run
   `git init` inside an existing repository. If `main` or a usable baseline is
   missing, ask how to establish it.
2. Before a repository exists, inspect and edit only agreed initiation documents.
   For a genuinely new repository, Phase 0 authorization permits `git init -b main`,
   safe ignore rules, and one explicit baseline commit on `main`. Review/stage
   only safe template files, not the entire target. Follow
   [commit discipline](git-workflow.md). Record the baseline hash.
3. That baseline is the only agent-authored `main` commit exception. Once it exists,
   never check out, commit to or update `main`. Use the operator's baseline for
   existing repositories.
4. Inspect branches and worktrees. Create `dev` from committed `main` only if absent;
   preserve existing `dev` history. Choose an available
   [workspace ID](identities.md). Default to
   `<primary-checkout>/worktrees/<workspace-id>`; preserve an established external
   layout when appropriate. Never nest or reuse another session's worktree.
5. Before creating an internal worktree, verify its path is ignored. If necessary,
   add an explicitly scoped exclusion in shared Git `info/exclude`, record it,
   and commit permanent ignore rules from the feature worktree.
6. Create a distinct feature, for example
   `git worktree add -b feature/project-initiation worktrees/<workspace-id> dev`
   from the repository root, substituting the actual available path and branch.
   Immediately set the session's working directory to that worktree.
7. Verify path, branch, ancestry, main baseline and any applicable ignore rule.
   Record evidence and the session title. Perform all subsequent scaffolding,
   README completion and detailed planning in that worktree.
8. Run the Phase 0 gate. Stop at **Ready to merge** in the default mode; otherwise
   use [guarded integration](integration.md). Do not implement later features.

No concurrent implementation launches until the foundation and independent
assignments are committed on `dev`.
