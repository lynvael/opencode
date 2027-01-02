# Bloaters: too much to understand at once

Measure by independent decisions and data dependencies. Length helps find candidates; it does not prove a defect.

| Signal | Diagnose | First move | Leave alone when |
|---|---|---|---|
| Long Method | Does the reader alternate between workflow and low-level details? | Extract a named computation with a small input/output boundary. | A linear sequence is clearer together. |
| Large Class or module | Do different operations use distinct fields and change for unrelated reasons? | Group methods by data and reasons for change; move one coherent group. | A large declarative table represents one rule. |
| Primitive Obsession | Must callers remember units, allowed values or validation? | Encode the unit or validated value at the boundary. | A local scalar has obvious meaning. |
| Long Parameter List | Are callers reconstructing another object's state? | Pass only the cohesive input the operation actually needs. | Named independent options are already clear. |
| Data Clumps | Do the same fields travel, validate and change together? | Introduce a value with a meaningful name. | The fields merely occur together once. |

If extracting a helper requires passing most of the parent scope, reconsider the boundary. Do not hide the problem behind a mutable context bag.

See [composing methods](../refactoring/composing-methods.md), [moving responsibilities](../refactoring/moving-responsibilities.md), [organizing data](../refactoring/organizing-data.md) and [large service example](../../examples/decomposing-large-services.md).
