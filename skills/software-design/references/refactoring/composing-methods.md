# Composing methods

Start with a block whose purpose you can name. List inputs, outputs, mutations and early exits. Extract decisions with few dependencies first.

| Technique | Move | Check |
|---|---|---|
| Extract Method | Replace a coherent block with a call named after its result or effect. Pass its actual inputs. | A return from the helper does not return from its caller. Preserve cancellation and cleanup scope. |
| Inline Method | Substitute a trivial helper at its use site when its name hides more than it explains. | Keep useful policy names, dispatch and public contracts. |
| Extract Variable | Name a non-obvious expression near its first use. | Don't evaluate a guarded expression eagerly. |
| Inline Temp | Remove a temporary that only repeats an obvious name. | Do not repeat work, consume an iterator twice or read mutable state again. |
| Split Temporary Variable | Give unrelated phases distinct values instead of reassigning one variable. | Retain intentional accumulation. |
| Replace Temp with Query | Extract a reusable deterministic calculation. | Keep a snapshot when repeated reads may differ. |
| Remove Assignments to Parameters | Keep the input intact and name the derived value. | Distinguish rebinding from mutating a caller-owned object. |
| Substitute Algorithm | Lock in boundary cases, then replace the computation separately from moving it. | Compare ordering, precision, errors and resource cost. |

Example: `if amount - reserved >= requested` becomes `if canReserve(amount, reserved, requested)` when several callers share the exact same reservation policy. If the expression is local and obvious, `available = amount - reserved` may suffice.

If extraction creates a long list of mutable parameters, look for a missing [operation owner](moving-responsibilities.md) rather than forwarding the whole service.
