# Simplifying conditionals

First write down the outcome and effects for overlapping conditions. Earlier branches may intentionally win.

1. **Decompose Conditional:** name the decision and the substantial actions. Keep a simple comparison inline.
2. **Guard Clauses:** return early for invalid, stale or finished work. Preserve required cleanup, transaction boundaries and acknowledgement on every exit.
3. **Consolidate Conditional Expression:** combine guards only when both outcome and effects match. Check short-circuit evaluation.
4. **Consolidate Duplicate Fragments:** move a common action out of branches only if every intended branch performs it at the same point. Check unknown events and fallthrough.
5. **Replace Nested Selection with Data:** use a lookup for pure key-to-value mappings. Preserve missing-key behavior, priority and lazy evaluation.
6. **Replace Conditional with Polymorphism:** when the same variation drives several independently evolving algorithms, isolate selection and delegate. Prefer a function for one operation. See [Strategy](../patterns/behavioral.md#strategy).
7. **Introduce Special Case:** represent a legitimate absence with defined behavior. Never make an authorization failure, corrupt input or unavailable dependency look like success.

Example: `if stale: acknowledge(); return` and `if failed: recordFailure(); acknowledge(); return` cannot become a single early return without preserving the failure effect.

A single exhaustive dispatcher may be clearer than a registry. See [event example](../../examples/simplifying-event-handlers.md).
