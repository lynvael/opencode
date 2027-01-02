# Misused abstractions

- **Switch Statements:** find repeated selection of the same variant across operations. Centralize selection before introducing polymorphism. A single exhaustive event dispatcher is often the right owner. See [simplifying conditionals](../refactoring/simplifying-conditionals.md).
- **Temporary Field:** a field is valid only between two calls and unrelated methods must check it. Keep short-lived data local or group a whole operation's state. Do not discard state that must survive asynchronous delivery.
- **Refused Bequest:** a subtype disables inherited operations, tightens input rules or breaks promised effects. Narrow the shared contract or delegate instead of inheriting. Verify existing callers. See [generalization](../refactoring/generalization.md).
- **Alternative Classes with Different Interfaces:** callers repeatedly translate equivalent operations. Normalize owned APIs or adapt an external one at its boundary. Don't equate operations with different ordering, retry or error semantics. See [Adapter](../patterns/structural.md#adapter).

In languages without classes, look for the same problems in records, modules and protocols. A type test for an optional capability is not automatically a design error.
