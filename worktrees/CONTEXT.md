# Workspace contract — onboard an isolated implementation session

## Inputs

- Working (this run): `../PLAN.md` and its exact assigned phase link.
- Reference (every run): `../_shared/git-workflow.md`.
- Reference (every run): `../_shared/identities.md`.

Do NOT load: other worktrees' uncommitted source or all phase records.

## Process

1. Inspect committed `dev` assignments, branch names and
   `git worktree list --porcelain`. Confirm phase ownership and a free workspace ID.
2. Create or explicitly resume one owned worktree. Default to an ignored child of
   this container; preserve an established external layout instead where appropriate.
   Never nest worktrees or commandeer another session's workspace.
3. Create a descriptive feature from current local `dev` and set the session's
   actual working directory to the owned worktree immediately.
4. Run `git rev-parse --show-toplevel`, `git branch --show-current` and
   `git worktree list --porcelain` there. Verify the feature's `dev` ancestry and,
   for internal paths, ignore protection. Record actual path, ID, branch and baseline.
5. Read-only audits may skip creation; explicitly authorized template maintenance
   follows the planning exception. Record the reason rather than inventing a worktree.

## Outputs

- A verified owned workspace and separate phase ownership/branch/path metadata,
  or a recorded permitted exception.

## Check

A person compares command results and phase metadata, confirming isolation, branch
baseline and assignment. Any mismatch stops implementation.
