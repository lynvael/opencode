# Organizing data

- **Encapsulate Field:** find all writes and the invariant they must preserve. Replace related writes with a named transition, not one setter per field. Expose read-only views when callers must not mutate collections.
- **Replace Data Value with Object:** group a value with validation, units or comparisons shared by multiple callers. Parse at the boundary. Preserve wire representation, equality, rounding and missing-value behavior.
- **Replace Type Code:** use a named constant or enum for a closed set of labels. Use tagged variants when each case requires different data. Consider [State or Strategy](../patterns/behavioral.md) only for substantial varying behavior.
- **Replace Magic Number:** name a domain limit or unit near its owner. Do not create configuration unless someone actually needs to change it independently.
- **Separate Derived Data:** compute a value from the authoritative source instead of synchronizing copies. Keep a snapshot if it records a historical fact, not current state.
- **Encapsulate Collection:** return an iterator, immutable view or copy according to caller needs. Check whether a shallow copy still exposes mutable elements and whether readers expect live updates.

Example: a successful operation requires a result and a failed operation requires an error. Prefer `Pending | Succeeded(result) | Failed(error)` where supported. Do not add independent `hasResult` and `failed` flags. A separate fact such as `notificationSent` may coexist with either terminal outcome.
