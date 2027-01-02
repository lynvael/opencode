# Dispensables: what can disappear?

- **Duplicate Code:** compare the reason for change, preconditions, error behavior and effect order. Extract the shared decision rather than parameterizing every difference. Keep similar but independent policies separate.
- **Comments:** replace narration with a name or explicit invariant. Preserve rationale, contracts and non-obvious ordering constraints. Leave unrelated comments alone.
- **Lazy Class / Middle Layer:** inline a wrapper with no behavior, translation or boundary role. Verify public consumers first.
- **Data Class:** if many callers reconstruct the same rule from fields, move the rule to its owner. Immutable records, messages and DTOs can legitimately be data-only.
- **Dead Code:** check external callers, registration, reflection, generation and compatibility before removing anything. No local matches is not proof.
- **Speculative Generality:** remove unused extension points introduced by the change. Keep required public extension contracts and seams that support real tests or integrations.

If a shared helper needs mode flags for each caller, reconsider the extraction. See [composing methods](../refactoring/composing-methods.md) and [simplifying calls](../refactoring/simplifying-calls.md).
