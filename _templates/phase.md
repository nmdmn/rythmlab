# Phase <id> — <title>

| Field | Value |
|---|---|
| Phase ID | <stable ID matching PLAN.md> |
| Status | Not started |
| Owner | Unassigned |
| Branch | Unassigned |
| Worktree | Unassigned |
| Dependencies | <phase IDs, or None> |
| Dev baseline | <commit hash, or Not established> |
| Last updated | <YYYY-MM-DD> |

## 1. Objective

<One observable outcome and why this phase is necessary. Record Owner as the
responsible workspace/session ID, independently of Branch and Worktree.>

## 2. Scope

- In scope: <included work>
- Out of scope: <explicit exclusions>
- Constraints: <technical, security, compatibility, licensing, operational constraints>

## 3. Prerequisites and decisions

| ID | Prerequisite or decision | Resolution / evidence | Blocking? |
|---|---|---|---|
| D-<id>-01 | <requirement or decision, including applicable integration authorization> | <confirmed outcome, or Pending> | <Yes / No> |

## 4. Deliverables

| Path / artifact | Required result |
|---|---|
| <path or artifact> | <concrete content or behavior> |

## 5. Tasks

- [ ] T-<id>-01 — <specific action; reference its validation or acceptance criterion>

## 6. Acceptance criteria

- [ ] A-<id>-01 — <observable pass/fail condition supported by evidence>

All criteria must pass before **Ready to merge**. Stop there in operator-controlled
mode. **Merged into dev** additionally requires verified authorized integration
and publication of handoff metadata; see [integration](../_shared/integration.md).

## 7. Validation

| Check ID | Working directory | Exact command / procedure | Expected result |
|---|---|---|---|
| V-<id>-01 | <path> | <runnable command or reproducible manual procedure> | <observable success> |

Include the full project validation required before integration, or link its exact
commands in `README.md` and identify any additional phase-specific checks here.
Record unavailable checks as blockers rather than treating them as successful.

## 8. Evidence and blockers

### Evidence

| Date | Task / criterion / check | Tested branch / commit | Command / artifact | Observed result |
|---|---|---|---|---|
| <YYYY-MM-DD> | <IDs> | <branch and actual commit; explicitly identify uncommitted/no repository> | <command or artifact> | <actual outcome; not run if applicable> |

### Blockers

| ID | Affected tasks / criteria | Issue | Required action / owner |
|---|---|---|---|
| <B-<id>-01, or None> | <IDs, or Not applicable> | <issue, or None> | <next action and owner, or Not applicable> |

## 9. Handoff

- Completed: <verified results only, or None>
- Remaining: <unchecked tasks or blockers, or None>
- Integration: <pending, or integrated feature commit and publication status>
- Next task: <one exact action and intended owner; do not start a new phase automatically>
- Cleanup: <worktree/branch/lock state; preserve historical references>
