# Integration — operator-controlled by default, guarded when authorized

## Authorization gate

The default is `operator-controlled`: passing acceptance stops at **Ready to merge**.
Do not merge or delete the feature branch. Report the tested commit, baseline,
checks and exact operator handoff. After the operator integrates, verify ancestry
and reconcile phase/PLAN metadata before selecting dependent work.

An operator may opt into `guarded-automatic` during Phase 0 or later by explicit
instruction, recorded in PLAN and the assigned phase. An explicit one-off merge
request also authorizes that integration, not future automatic merges.
No-merge/no-commit instructions override either mode. Only the operator promotes
`dev` to `main`.

The following safeguards apply to every agent-performed integration. Never modify
another checkout to complete them.

## Guarded procedure

1. Commit scoped work with accurate **Ready to merge** status. The owned feature
   worktree must be clean, on the expected branch, with no Git operation in progress.
2. Serialize integrations with an atomic directory lock named `agent-integration.lock`
   inside the absolute shared Git directory
   (`git rev-parse --path-format=absolute --git-common-dir`). Record the owning
   session/branch. Hold it through validation, integration and cleanup; release it
   on every normal exit. If occupied, defer and report a retry task; never remove
   another session's lock or Git's lock files. Operator updates to `dev` must also
   respect this lock.
3. Under the lock, check whether `dev` has commits missing from the feature. If so,
   use `git merge --no-commit --no-ff dev`, reconcile PLAN and affected phases, run
   relevant checks, then create the merge commit. Preserve other phases' evidence.
   Resolve only unambiguous additive plan conflicts automatically. Stop for
   ambiguous/code conflicts, aborting only this session's newly started merge.
4. Run full documented validation on the combined result regardless of divergence
   count. On failure, record the blocker, commit safe progress and leave `dev` unchanged.
5. Record the actual tested commit, results and `dev` baseline in the phase, and
   synchronize its PLAN row in a separate plan commit. Check metadata changes; if
   they change behavior or validation inputs, rerun full validation. Do not cite
   a self-referencing future commit. If `dev` advances, synchronize and validate again.
6. Inspect `git worktree list --porcelain`. If another worktree holds `dev`, leave
   **Ready to merge**; never detach it or bypass branch protection. Otherwise, in
   the clean owned worktree, `git switch dev`, recheck HEAD against the tested
   baseline, then `git merge --ff-only <feature-branch>`. If the baseline changed,
   return to the feature and repeat synchronization and validation.
7. Verify `dev` reached the intended commit. On `dev` in the owned worktree, update
   only the phase and its PLAN row to **Merged into dev**; record the integrated
   commit and exact next task, run metadata checks and commit. This is not a release
   to `main`. Report code integrated but handoff metadata pending if publication fails.
8. After successful integration and publication, leave the owned worktree clean
   and detached with `git switch --detach dev`. Verify the feature tip is an
   ancestor of `dev`, then delete only this session's feature with
   `git branch -d <feature-branch>`; never force deletion. Keep the worktree and
   historical branch references.
9. On exit, detach from `dev` if this session checked it out and the worktree is
   clean, even if cleanup was incomplete. Never discard changes to detach.
   Release only this session's lock. Report any remaining lock, dirty/checked-out
   `dev` or feature branch for explicit recovery; never claim incomplete cleanup passed.

Stop at the phase boundary. A dependent session must verify committed `dev` metadata
before starting; mismatches require reconciliation, not assumed completion.
