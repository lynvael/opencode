---
name: software-design
description: 'Use when designing, implementing, refactoring or reviewing application code. Diagnose growing services, tangled state, duplication, coupling and complex control flow. Choose a behavior-preserving refactoring, a design pattern or a simpler alternative. Includes a pre-implementation design pass and a final diff self-check.'
---

# Software design

Make the requested behavior easy to understand, verify and change. **Inspect your own work; do not manufacture a refactoring.** A passing test tells you about behavior, not where the next change will land.

Use the project's conventions and relevant language or framework skills for implementation. Stay within the accepted architecture and task scope. This skill does not authorize edits in review mode, new dependencies or changes to shared contracts.

## Implementation cycle

Follow this cycle for code changes, including fixes after review. For review-only work use [design review](references/design-review.md) instead; do not edit. For design-only requests stop after the design decision.

1. **Understand** the requested behavior, existing solution and constraints.
2. **Design** the smallest change that protects the relevant invariants. Use the design pass below.
3. **Implement** the behavior within scope. For refactoring-only work, establish the baseline first and use the safe refactoring loop below.
4. **Verify** the result with a focused check of the changed behavior and the relevant failure path. Distinguish existing failures from new regressions. Resolve regressions before optional restructuring.
5. **Critique and refactor** your actual diff, even when tests pass. Self-critique is required; edits need a concrete reason.
6. **Re-verify if changed.** Inspect the revised diff and rerun affected checks after the last edit. Complete outstanding required checks; don't repeat valid checks on unchanged code.
7. **Deliver** the result with meaningful decisions, final verification evidence and gaps. Do not output an internal questionnaire or a list of patterns.

For trivial changes, combine steps rather than skipping the diff check. No separate plan, approval or review round is implied.

### Design pass

For a small fix, find the owner of the rule, its callers and the regression check. For larger work:

1. Trace one normal path and one failure or cancellation path. Read nearby code and tests before inventing a new abstraction.
2. Name the rule that must hold, the data it needs, who may mutate it and which effects callers observe. For concurrent work, identify the execution context that owns each mutation.
3. Before extending a component, ask whether the new rule belongs there or the component merely has convenient access to its dependencies. Group operations by the data and invariants they share. Reuse an existing owner or extract one cohesive operation when it isolates an independent change. Splitting files alone does not change ownership. See [moving responsibilities](references/refactoring/moving-responsibilities.md).
4. Sketch the simplest direct implementation. Compare an alternative only if it solves a present problem. What would change in fewer places? What extra concepts would a reader have to learn?

If existing structure blocks the feature, isolate a small preparatory refactoring and verify it **before** changing behavior. Otherwise implement the behavior first. Keep behavior changes distinguishable from structural edits.

### Self-critique

Read the resulting code in context, including new files and affected callers. For nontrivial changes, read [self-critique](references/self-critique.md) and apply the relevant probes. For a small local change, use these questions directly:

- Can you follow the main scenario without tracing unrelated details? Did one routine acquire multiple independent jobs?
- Did you spread a rule across branches, layers or callers? Do similar fragments really change together?
- Can callers construct an invalid state, skip cleanup or apply an effect twice? Did you change ordering, ownership or error handling?
- Did you add a flag, wrapper, interface or extension point that could be removed without losing a real capability?

For each concrete problem **introduced or amplified by your change**, fix it locally when safe. Prefer deleting code, naming a decision, moving a rule or reusing an existing operation before adding a type. If the problem predates the task and is unrelated, leave it alone. Flag material risks that need broader work.

### Safe refactoring loop

1. State the observable behavior to preserve. Establish a baseline with relevant tests; cover an untested risky path with a focused characterization test where possible. Do not encode a known bug as desired behavior.
2. Make one coherent structural change. Do not silently change a default, error, timing guarantee or public API.
3. Re-run the affected checks. If behavior differs, isolate the cause before continuing. If verification is unavailable, avoid speculative restructuring and report the gap.
4. Compare the result against the original problem. Stop when the requested behavior works, the diff is clear and no concrete in-scope problem remains.

## Find the right reference

Beyond the required pass for your mode, read only the references that match an observed problem.

| What you see                                                                | Start here                                                      |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Competing principles, unclear responsibility                                | [Principles as questions](references/principles.md)             |
| Reviewing someone else's change                                             | [Design review](references/design-review.md)                    |
| Growing files, long methods, repeated parameter groups                      | [Bloaters](references/smells/bloaters.md)                       |
| Type switches, awkward inheritance, incompatible APIs                       | [Misused abstractions](references/smells/oo-abusers.md)         |
| One feature touches many places or one module changes for unrelated reasons | [Change preventers](references/smells/change-preventers.md)     |
| Copied rules, dead code, unused flexibility                                 | [Dispensables](references/smells/dispensables.md)               |
| Deep navigation, leaked internals, pass-through layers                      | [Couplers](references/smells/couplers.md)                       |
| Flags, transitions, async callbacks, cleanup                                | [State and lifecycle](references/smells/state-and-lifecycle.md) |

### When you already know the problem

| Need                                                       | Reference                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Extract, inline or simplify a computation                  | [Composing methods](references/refactoring/composing-methods.md)               |
| Put behavior next to its owner                             | [Moving responsibilities](references/refactoring/moving-responsibilities.md)   |
| Protect invariants and group data                          | [Organizing data](references/refactoring/organizing-data.md)                   |
| Untangle branches and repeated decisions                   | [Simplifying conditionals](references/refactoring/simplifying-conditionals.md) |
| Reduce caller knowledge or argument ambiguity              | [Simplifying calls](references/refactoring/simplifying-calls.md)               |
| Share behavior or undo a hierarchy                         | [Generalization](references/refactoring/generalization.md)                     |
| Vary construction or manage instance scope                 | [Creational patterns](references/patterns/creational.md)                       |
| Connect, wrap or compose components                        | [Structural patterns](references/patterns/structural.md)                       |
| Vary algorithms, transitions or collaboration              | [Behavioral patterns](references/patterns/behavioral.md)                       |
| Separate decisions from effects or compose transformations | [Functional techniques](references/patterns/functional.md)                     |

Patterns describe roles, not mandatory class diagrams. A function, a record or a language feature may already implement the pattern. Do not replace an idiomatic solution to make a pattern more visible.

## Worked examples

- [Decompose a large service without distributing state](examples/decomposing-large-services.md)
- [Separate independent lifecycles](examples/managing-complex-state.md)
- [Keep a switch, extract the work](examples/simplifying-event-handlers.md)
- [Preserve ownership under backpressure](examples/resource-ownership.md)
