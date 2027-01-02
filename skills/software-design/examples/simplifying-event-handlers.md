# Keep a switch, extract the work

**Task:** change how a queue processes chunks. The dispatcher also handles start, completion and unknown events. A caller waits for acknowledgement.

**Before** (pseudocode):

```text
if stale(event):
    release(ack)
    return
switch event.kind:
    case Start: begin(event); release(ack)
    case Chunk:
        appendToHistory(event.data)
        if muted or empty(event.data):
            release(ack)
            return
        parts = split(event.data)
        if empty(parts):
            release(ack)
            return
        enqueue(parts, ack)
    case Done: finish(event, ack)
    default: logUnknown(event); release(ack)
```

**After:** keep the stale guard and switch. Replace only the `Chunk` body with `handleChunk(event.data, ack)`.

```text
handleChunk(data, ack):
    appendToHistory(data)
    if muted or empty(data):
        release(ack)
        return
    parts = split(data)
    if empty(parts):
        release(ack)
        return
    enqueue(parts, ack)
```

This is useful when the chunk policy changes independently of dispatch. The dispatcher still lists every supported event. A registry of handler classes would make that list harder to inspect without solving another problem.

**Traps:** moving the muted guard above history collection changes behavior. Releasing every acknowledgement at the end of dispatch breaks a full queue. Hoisting common metadata updates above the switch may mutate state for unknown events.

**Check:** stale events have no effects beyond release; muted data still enters history; empty output releases immediately; a full queue retains the acknowledgement; an unknown event is reported and released without changing job metadata.

See [ownership example](resource-ownership.md).
