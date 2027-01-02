# Separate independent lifecycles

**Task:** silence presentation without stopping production of a result. A job may finish producing while its queued presentation is still playing.

**Before:** several paths repeat `received && kind == Done && settled`. Some also check for queued items, cancellation or suppression. Combining every check into one generic `canFinish` would erase meaningful differences.

First separate the facts:

| Question | Owner | Meaning |
|---|---|---|
| Has a terminal event arrived, and which one? | Job event handler | Outcome, not proof the reader has closed |
| Has the reader settled? | Reader completion handler | Transport completion, not proof of success |
| Is presentation suppressed? | Job control | Output policy, independent of production |
| Is output pending? | Queue owner | Outstanding work, not the terminal outcome |

**After** (Go fragment): extract only the shared decision.

```go
func (j *job) settledWith(kind eventKind) bool {
    return j.received && j.kind == kind && j.settled
}
```

Use `j.settledWith(done)` in the paths that previously tested all three facts. Keep the queue check on the path that drains output. Keep suppression, cancellation, failure and current-job guards where their semantics differ. Do not remove `received` just because the zero value happens to be unused today.

**Check the protocol**, not just the helper:

| Trace | Expected observation |
|---|---|
| Suppress while producing | Output stops; production continues. |
| Done, no settlement yet | Successful completion is not published yet. |
| Done, settled, outstanding output | Normal playback still drains. |
| Settlement without a required terminal event | Existing protocol error is preserved, not reclassified as success. |
| Late completion for replaced job | Current job is unchanged. |

Only replace flags with an enum after proving exclusivity. Consider [State](../references/patterns/behavioral.md#state) if several operations vary by the same phase, not because a struct has many fields.
