# Moving responsibilities

Make a small map: operation, fields it owns, collaborators it calls, reason it changes. Group by shared invariants, not by whether methods have similar names.

1. **Move Method:** move a decision that mostly uses another owner's data. Pass necessary facts in; do not make a domain object import a transport or database to reach them.
2. **Move Field:** relocate a value with the operation that validates and changes it. Update construction and all writers. Avoid a migration period with two authoritative copies.
3. **Extract Class / module:** move a cohesive set of fields and operations together. Start with a private type, function or local module. Keep communication narrow and dependencies one-way.
4. **Inline Class:** merge an object that contributes no independent behavior or boundary. Check identity, lifetime and external callers before removing it.
5. **Hide Delegate:** replace repeated knowledge of internal navigation with a meaningful operation, e.g. `order.deliveryWindow()` instead of callers walking a carrier's private schedule.
6. **Remove Middle Man:** if callers need the delegate's entire stable API and the wrapper adds no policy, expose the appropriate capability directly.

Keep the old entry point delegating during a necessary compatibility transition. Do not retain both implementations. Verify that the extracted unit does not need a back-reference to the whole owner for every operation.

Moving methods between files alone improves navigation, not ownership. See [large service example](../../examples/decomposing-large-services.md).
