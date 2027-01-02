# Couplers: who knows too much?

| Signal | Probe | Response |
|---|---|---|
| Feature Envy | Does a method mostly inspect another object's private state? | Move the decision to the data owner or a pure function. Keep cross-object orchestration outside. |
| Inappropriate Intimacy | Can two components mutate each other's internals? | Pick one writer and expose an explicit operation. Verify ordering and atomicity. |
| Message Chains | Must callers know the path through several collaborators? | Hide a volatile path behind a meaningful query. Keep public data traversal simple. |
| Middle Man | Does a layer forward every operation unchanged? | Inline it unless it protects policy, translation, compatibility or a real boundary. |
| Incomplete Library Class | Is vendor-specific conversion repeated by clients? | Add a local conversion or adapter; do not modify vendored code. |

Compare “hide delegate” and “remove middle man” by asking which details become public if the layer disappears. See [moving responsibilities](../refactoring/moving-responsibilities.md) and [structural patterns](../patterns/structural.md).
