# Self-critique before handoff

Review the implementation you actually produced, not the plan you intended to follow. Use the relevant probes below as part of one diff check. Do not turn them into a report.

## Reconstruct the change

Read the full changed path from a caller's perspective, including new files. Compare it with the original behavior and acceptance criteria. Separate intended differences from incidental ones. Do not edit unrelated work in the same diff.

## Challenge the design

| Area | Probe | Check against the code |
|---|---|---|
| Responsibility | Did I put behavior here because this object owns the rule or because it has convenient dependencies? | Identify the owner and the operations that would need to change together. Extract a cohesive operation only if it reduces that coupling. |
| Readability | Can another developer follow the normal path and tell which failure wins? | Read the entry point without opening every helper. Name a hidden decision, flatten a branch or inline a needless detour. Preserve effect order. |
| Duplication | Did I copy a rule, miss an existing operation or merge unrelated policies? | Compare callers, preconditions, errors and reasons to change. Share the decision, not coincidental syntax. |
| State and effects | Can a caller bypass an invariant, repeat an effect or leave a resource waiting? | Trace one relevant alternate path: cancellation, retry, partial failure or stale callback. Identify the writer and cleanup owner at each handoff. |
| Abstraction | What real capability would disappear if I removed this flag, wrapper, interface or new layer? | Compare the current implementation with a direct version. Choose a pattern only if it solves a present problem more clearly than a local change. |

## Make a decision

If someone else submitted this diff, what would you ask them to improve? Knowing what you know now, would you still choose this design? Test the weakest choice against a concrete supported scenario. A preference without a consequence is not a finding.

- **Fix now:** the change introduced or amplified a concrete problem and a safe local correction is available. Make the smallest correction yourself, inspect the revised path and repeat affected checks. Don't leave this as a suggestion for the reviewer.
- **Keep:** the alternative adds more concepts than it removes, or the current code already protects the rule. Stop; no cosmetic rewrite is needed.
- **Escalate:** the fix needs a contract change, broader ownership, unavailable verification or explicit approval. Preserve scope and report the consequence and missing decision. Never present an unverified critical path as complete.

Example: a new cancellation branch releases an item but leaves a producer waiting. A shared release operation is useful only if cancellation and normal completion both own the pending acknowledgement at that point. Check cancellation with a full queue and a late callback after replacement. Do not unconditionally release at handler exit; that would bypass backpressure. See [resource ownership](../examples/resource-ownership.md).
