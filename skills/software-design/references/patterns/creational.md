# Creational patterns

Start with a literal, constructor or named function. Use the first option that makes invalid construction hard without hiding lifetime, I/O or failure.

## Factory Method

**Signal:** a stable workflow must let a specialization choose which product to create. **Move:** replace construction inside the workflow with a creation hook returning the required capability. For example, an importer opens a format-specific reader, then runs the same validation.

**Prefer less:** inject a reader or factory function when creation is the only variation. A standalone constructor switch is a simple factory, not a reason for a subclass hierarchy. Verify who closes the result on partial failure.

## Abstract Factory

**Signal:** clients repeatedly construct related products that must be compatible. **Move:** choose one family at the boundary; let it create matching products, e.g. a parser and encoder for one protocol revision.

**Prefer less:** pass a validated pair if already built. The factory makes new families easy but a new product operation affects every family. Test cross-family mismatch prevention.

## Builder

**Signal:** callers repeat multi-stage assembly with dependent options. **Move:** collect choices separately and validate once when producing the usable value. For example, build a query from clauses, then bind values in clause order.

**Prefer less:** named arguments, defaults or a validated options record. A mutable builder can leak prior choices across builds; specify reuse and test invalid combinations.

## Prototype

**Signal:** new objects begin as variations of configured instances and reconstructing them is complex. **Move:** copy a known template and override differences, e.g. derive report layouts from a saved layout.

**Prefer less:** immutable updates or a plain constructor. Define what is shared, copied or regenerated. Never blindly clone identities, locks or live handles. Mutating a copy must not affect its source unexpectedly.

## Singleton

**Signal:** the application requires exactly one instance in a defined scope, not merely convenient access. **Move:** distinguish enforcing uniqueness from providing global access. For a process-owned resource, construct once at startup and pass it to consumers when possible.

**Prefer less:** explicitly scoped instances. Global access hides dependencies and complicates cleanup, parallel tests and tenant isolation. A process singleton cannot enforce uniqueness across replicas. Verify creation, shutdown and failure recovery in the required scope.
