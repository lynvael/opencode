# Behavioral patterns

Identify who selects behavior, who owns state and who must observe completion. For a single branch or fixed sequence, ordinary control flow is usually clearer.

## Strategy

**Signal:** callers choose among supported algorithms with the same contract. **Move:** isolate the varying operation and select it once, e.g. pass a shipping cost function into checkout.

**Prefer less:** a table for rates, a branch for two small calculations. Do not invent a class per function. Test common inputs, rounding, failures and the selection point.

## State

**Signal:** several operations repeatedly branch on the same exclusive phase and transitions determine permitted behavior. **Move:** put transitions under one owner. Use state-specific behavior when a transition table or enum no longer explains the rules.

**Prefer less:** named predicates for independent facts. A transition table is a state machine, not necessarily the object-oriented State pattern. Test illegal transitions and repeated events. See [independent lifecycles](../../examples/managing-complex-state.md).

## Chain of Responsibility

**Signal:** an ordered set of handlers can handle, reject or pass a request onward. **Move:** make the continuation and stop conditions explicit, e.g. select the first applicable support handler.

**Prefer less:** a loop or guard clauses for a fixed sequence. Define what happens when nobody handles the request. Test short-circuiting, order and duplicate effects.

## Command

**Signal:** an operation needs its own identity, queueing, scheduling, audit or undo. **Move:** capture the request separately from its execution, e.g. queue an edit with its document version.

**Prefer less:** direct calls or closures for immediate actions. Deferred commands risk stale input and duplicate delivery. Define validation time, retry semantics and what undo can actually restore.

## Iterator

**Signal:** clients repeat traversal details or pagination. **Move:** expose incremental traversal while hiding representation, e.g. iterate records rather than managing page tokens.

**Prefer less:** a native generator or ordinary loop. Specify ordering, snapshot behavior, errors and early termination. Ensure breaking iteration releases resources.

## Mediator

**Signal:** peers call each other in cycles to coordinate one workflow. **Move:** centralize the interaction, not all participant logic, e.g. a dialog coordinates validation and enabling submission.

**Prefer less:** direct calls for a simple dependency. A mediator can grow into a god object. Test feedback loops and reentrant callbacks.

## Memento

**Signal:** undo or rollback needs an opaque snapshot of private state. **Move:** let the owner create and restore the snapshot, e.g. restore a document selection and text revision.

**Prefer less:** immutable versions or a small inverse operation. Snapshots cost memory and cannot undo external side effects. Check version compatibility and aliasing.

## Observer

**Signal:** independent subscribers react to an event without the producer knowing each one. **Move:** publish a fact after the relevant change and define subscription lifetime.

**Prefer less:** explicit calls when order, success or a mandatory response controls the workflow. Test unsubscribe, subscriber failure, duplicate notifications and reentrancy. Observer alone offers no durable delivery guarantee.

## Template Method

**Signal:** related implementations share a stable ordered algorithm with narrow varying steps. **Move:** fix the sequence and provide hooks for those steps, e.g. parse, validate, then store.

**Prefer less:** a function taking callbacks. Avoid inheritance when variants need different sequencing or transaction boundaries. Test invariant steps on failure as well as success.

## Visitor

**Signal:** many operations target a stable set of node types. **Move:** group each operation's behavior across node types, e.g. keep formatting separate from type checking in a syntax tree.

**Prefer less:** exhaustive matching for a small closed union. A new node type changes every visitor. Check traversal order and coverage of all variants.
