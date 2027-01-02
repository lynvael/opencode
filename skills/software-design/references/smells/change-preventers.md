# Change preventers

Trace a requirement across the diff and its callers. Use history if available; do not invent future variation.

- **Divergent Change:** one component needs unrelated edits for changes in policy, storage format and UI. Separate the independently changing rule from the workflow. Keep one coordinator if ordering matters.
- **Shotgun Surgery:** a single rule must be updated in many places. Name one owner and move the decision there. Distinguish required transport mappings and tests from duplicate policy.
- **Parallel Inheritance Hierarchies:** adding a variant forces matching subtypes in several families. See if one family can delegate to the other or if a table of valid combinations suffices. Separate families are legitimate when they vary independently.

Check the result by replaying the actual requested change mentally. Fewer files mean little if every caller still needs to know the rule.

See [moving responsibilities](../refactoring/moving-responsibilities.md) and [generalization](../refactoring/generalization.md).
