# Identities — workspace ownership without a fixed roster limit

Use a unique workspace/session ID such as `session-20261206-a7f3`. Check committed
assignments, branches and `git worktree list --porcelain` before claiming it.
Coordinate with the operator if sessions may race; a name is not a lock.

The workspace ID identifies a session, the feature branch identifies a change, and
the phase Owner identifies responsibility. Record all three separately.
Keep the same workspace ID and owned worktree throughout a session. A persistent
worktree remains reserved until explicitly reassigned, even if detached or idle.
Resume it only with an explicit handoff or continuation of its owning session.

Optional Warhammer-inspired IDs/callsigns remain available:

| Optional ID | Callsign |
|---|---|
| `anxious-astartes` | Brother Overthink |
| `bureaucratic-bolter` | Form 40,000-B |
| `caffeinated-commissar` | Summary Espresso |
| `confused-custodian` | Guardian of the Wrong Door |
| `grumpy-gretchin` | Chief Grumble |
| `heretical-toaster` | The Forbidden Appliance |
| `nervous-necron` | Lord Reboot |
| `orkward-engineer` | Mek It Work |
| `sleepy-servitor` | Unit Snooze-Pattern |
| `suspicious-skull` | Definitely Not a Servo-Spy |

Never take another session's ID, branch or worktree. If every callsign is reserved,
choose another unique workspace ID; roster exhaustion is not a blocker.

When the client supports session titles and the project name is confirmed, use
`<workspace-id>@<project-name>` and record it in phase evidence. If unsupported,
record that limitation. Naming never reopens an already confirmed license choice.
