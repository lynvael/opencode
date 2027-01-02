# Preserve ownership under backpressure

**Task:** simplify repeated acknowledgement cleanup. A producer blocks until its batch enters a bounded queue or is discarded. Calls are serialized and there is at most one pending batch. If either assumption fails, a single pending slot is not sufficient.

**Before:** several exits release an acknowledgement locally. On a full queue, the loop saves both the unqueued tail and the acknowledgement. Drain and cancellation each duplicate the code to release the saved acknowledgement.

**Bad simplification:** `defer close(ack)` in the entry handler. It releases a blocked producer too soon and the queue may close the same channel later. A once-only guard would still release it too early.

**After:** centralize release of the *owned pending slot*, not every acknowledgement in the program. Only the event loop calls these methods.

```go
func (q *queue) releasePending() {
    ack := q.pendingAck
    q.pendingAck = nil
    if ack != nil {
        close(ack)
    }
}

func (q *queue) discardPending() {
    q.remaining = nil
    q.releasePending()
}
```

Normal drain calls `releasePending` only after accepting the final queued item. Cancellation calls `discardPending`. Immediate acceptance still releases locally. On transfer, the entry handler stops using the acknowledgement. No worker gets permission to mutate the slot.

| Path | Who releases? | When? |
|---|---|---|
| Rejected or fully accepted | Entry handler | Before return |
| Partially queued | Queue owner | Last outstanding item accepted |
| Cancelled while blocked | Queue owner | After discarding the remainder |
| Late callback from prior job | Nobody in that callback | Ignore before touching the current slot |

**Check:** use a capacity-one queue and explicit synchronization, not sleeps. Submit three items, confirm the producer remains blocked with one item still pending, then accept the last item and observe one release. Repeat with cancellation and a late callback after replacement. Check order, absence of double close and absence of blocked waiters.
