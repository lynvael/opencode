# Simplifying calls

Read two real call sites before redesigning the signature. Preserve public compatibility unless the request authorizes a change.

| Technique | Example | Constraint |
|---|---|---|
| Rename Method | `process` becomes `reserveStock` | Choose the caller's intent; check external references. |
| Replace Parameter with Explicit Methods | `stop(true)` becomes `abort()` and `stop(false)` becomes `drain()` | Keep a mode value when the caller already has a meaningful mode. |
| Introduce Parameter Object | `start, end, zone` become a validated `TimeWindow` | Group one concept, not all arguments. |
| Preserve Whole Object | Pass a range rather than repeatedly unpacking its bounds. | Don't pass an entire request into business logic for one field. |
| Separate Query from Modifier | Separate computing a quote from sending it. | Keep atomic operations such as claiming a queue item intact. |
| Remove Parameter | Drop a redundant value derived from the same authoritative input. | Preserve explicit timestamps, snapshots and cancellation signals. |
| Replace Constructor with Named Creation | `fromBytes` and `fromPath` express different input contracts. | Prefer ordinary construction when there is no ambiguity. |

Check defaults, error order, argument evaluation, named callers and the compiler or type checker. A compatibility wrapper should adapt one path, not duplicate the rule.
