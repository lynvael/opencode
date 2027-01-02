# Structural patterns

Identify what must change independently. A wrapper is useful only when it protects callers from a real difference or enforces a contract.

## Adapter

**Signal:** clients repeatedly convert an external API into local terms. **Move:** map values, errors, units and cancellation at one boundary. Example: turn vendor-specific delivery responses into the application's delivery result.

**Prefer less:** a conversion function for one value. Don't hide weaker guarantees. Test unknown statuses and partial failures.

## Bridge

**Signal:** two independent axes produce a growing cross-product of implementations. **Move:** compose one axis with the other's capability, e.g. report layouts use a drawing API supplied by different renderers.

**Prefer less:** a callback for one variable step. Two public hierarchies cost more than a few stable cases. Check which combinations are actually supported.

## Composite

**Signal:** a leaf and a nested group support a meaningful common operation. **Move:** let a group apply the operation to its children, e.g. sum line items and bundles under the same pricing rules.

**Prefer less:** a recursive function over a simple tree. Don't force child management onto leaves. Check cycles, repeated nodes, ordering and empty groups.

## Decorator

**Signal:** independent optional behaviors wrap the same operation. **Move:** compose contract-preserving wrappers, e.g. measure a storage call without changing its result.

**Prefer less:** a local helper for one fixed combination. Order matters: measuring outside retries counts a logical call; inside counts attempts. Verify errors, cancellation and repeated effects.

## Facade

**Signal:** several callers repeat a fragile sequence across collaborators. **Move:** expose one use-case operation that owns sequencing and failure policy. Example: `exportReport` coordinates render, encode and close.

**Prefer less:** a local workflow function. Don't create a universal service that absorbs every business rule. Test partial failure and cleanup.

## Flyweight

**Signal:** profiling shows many copies of identical immutable state. **Move:** share intrinsic data and keep instance-specific context outside, e.g. reuse glyph outlines at different positions.

**Prefer less:** ordinary values until savings are measured. Indexing and retention can cost more than duplication. Check lifetime, memory and accidental shared mutation.

## Proxy

**Signal:** controlling access, loading or remote invocation must be centralized. **Move:** mediate calls through a compatible capability, e.g. check access before loading a document.

**Prefer less:** explicit calls when latency or failure must be visible. A proxy controls access; a decorator adds behavior; an adapter changes the interface. Check bypass paths, authorization scope and failure semantics.
