# Sharing and separating behavior

Compare concrete implementations first. Mark invariant steps, varying decisions and accidental similarities. If ordering differs for meaningful reasons, keep the workflows separate.

- **Pull Up Method / Field:** share only behavior or data with the same meaning and lifetime in every subtype. Run contract tests across implementations.
- **Push Down Method / Field:** move a capability out of a parent when only some variants can honor it. Update callers to require that capability explicitly.
- **Extract Interface:** name the smallest cohesive role a real consumer needs. Prefer an existing protocol or function when sufficient. Avoid copying a concrete class's entire public API.
- **Extract Superclass / Form Template Method:** share a stable, ordered algorithm with narrow variation points only if subtypes remain substitutable. In languages without inheritance, pass the varying operations explicitly.
- **Replace Inheritance with Delegation:** when a subtype rejects operations or inherits solely for reuse, hold the collaborator and expose only supported behavior. Check identity, lifecycle and initialization order.
- **Collapse Hierarchy:** remove a level that no longer carries a distinct contract. Check public extension points, serialization and framework discovery.

Example: two importers both validate then save, but one must stream and the other must validate the entire batch before writing. Share field validation, not a workflow that destroys all-or-nothing behavior.
