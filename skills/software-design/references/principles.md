# Principles as questions

Use a principle to explain a cost, not to win an argument. Start with a concrete change in this task.

| Principle | Ask | Useful move | Counterexample |
|---|---|---|---|
| Single responsibility | Which independent changes force edits here? | Separate a pricing rule from receipt rendering. | A short workflow can coordinate both. |
| Open/closed | Does each supported variant require editing unrelated consumers? | Localize selection; pass the varying operation in. | A closed set of events benefits from exhaustive matching. |
| Liskov substitution | Does each implementation honor caller expectations about inputs, outcomes, errors and effects? | Run the same contract tests against each. | A read-only store cannot promise writes by throwing “unsupported”. |
| Interface segregation | Which operations does this caller actually need? | Expose a cohesive capability. | Do not generate one interface per method by default. |
| Dependency inversion | Must a business decision understand a vendor response or framework callback? | Translate at the boundary, pass plain inputs inward. | A pure local calculation needs no injected service. |
| KISS / YAGNI | What requirement fails if we delete this machinery? | Remove unused modes and hooks. | Required compatibility and failure recovery are not speculation. |
| DRY | Would correcting one rule require the same correction elsewhere? | Put the rule in one place. | Matching values under different policies may diverge tomorrow. |
| Cohesion / separation of concerns | Which data and operations change together? | Keep them together; separate unrelated effects. | Splitting every step across files can obscure the workflow. |
| Information hiding / Law of Demeter | Must a caller traverse private structure or know a protocol? | Expose a meaningful operation. | Traversing a public immutable data tree is not hidden coupling. |
| Tell, don't ask | Does the caller read several fields just to enforce an object's invariant? | Move the guarded mutation to the owner. | Queries for display need not become commands. |
| Composition over inheritance | Is this a substitutable subtype or reuse of one behavior? | Delegate the behavior. | Keep an established framework hook when its contract fits. |
| Least astonishment | Can the caller predict effects, cost and failure from the API? | Make remote work, mutation and ownership explicit. | Do not rename a stable public API for taste. |

When principles conflict, preserve correctness and existing contracts first. Compare the number of independent decisions, not lines. A little duplication can be cheaper than an abstraction that requires callers to understand every variant.

For policy mixed with I/O, see [functional techniques](patterns/functional.md).
