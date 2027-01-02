# State and lifecycle

Before moving code, map one resource or operation: **identity, owner, allowed events, terminal condition, cleanup**. Include stale, repeated and out-of-order events where the contract permits them.

| Symptom | Question | Smallest useful move |
|---|---|---|
| Boolean blindness | What does `finish(true, false)` mean? | Name the operation or mode. |
| Flag explosion | Which facts are mutually exclusive? Which can overlap? | Name predicates; represent only exclusive phases as a single choice. |
| Invalid combinations | Can data required by a phase be absent? | Construct the phase and its data together. |
| Scattered transitions | Which code can change a phase without its required effects? | Route the transition through one owner. |
| Temporal coupling | Must clients call A before B without a guard? | Return a ready value or expose a guarded operation. |
| Stale callbacks | Can a previous operation affect its replacement? | Validate identity at the mutation point before effects. |
| Duplicated cleanup | Which exits release, transfer or retain the resource? | Identify ownership transfer before sharing cleanup. |
| Hidden effects | Does a query publish, cancel or perform I/O? | Separate the decision from the effect when ordering allows. |

Do not flatten independent timelines into a single enum. Do not move loop-owned state into workers merely to shorten a method. A lock or once-only primitive cannot fix an incorrect release time.

Test a normal trace plus the most consequential alternate ordering. Check observable effects, not private helper calls.

See [State](../patterns/behavioral.md#state), [independent lifecycles](../../examples/managing-complex-state.md) and [resource ownership](../../examples/resource-ownership.md).
