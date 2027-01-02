# Functional techniques

Use the language's existing idioms. Do not add a library or simulate another language's type system for these techniques.

| Technique | Move | Limit |
|---|---|---|
| Pure function | Pass a time or rate into a policy instead of reading it globally. | Preserve the point at which the value is observed. |
| Composition / pipeline | Name transformations such as parse, normalize and validate. | Keep error attribution, evaluation order and memory use visible. |
| Higher-order function | Pass a comparison or pricing function to a stable operation. | Use a named collaborator when lifetime and several operations matter. |
| Partial application | Bind a stable setting once and reuse the specialized function. | Do not capture stale request state or mutable authorization context. |
| Immutable update | Return a new value when several consumers need distinct versions. | Verify nested aliasing and allocation cost. |
| Option / Maybe | Represent legitimate absence explicitly. | Do not conflate an unavailable dependency with an absent value. |
| Result / Either | Make success and expected failure explicit using local conventions. | Preserve error causes and cancellation; do not wrap an existing idiomatic result twice. |

## Functional core, imperative shell

Before: a handler reads the clock, looks up a booking, decides eligibility, issues a refund and writes an audit entry in one branch.

After: the handler loads the facts and calls `refundDecision(booking, now, policy)`. The decision returns either a reason for rejection or the permitted amount. The handler executes the existing effects in their original transaction and order.

Test cutoff times and amounts without I/O. Separately test transaction behavior and repeated submissions. A pure decision does not guarantee atomicity: keep required locking or revalidation at the write boundary.
