# Review design through a concrete change

Use the project's review format and severity rules. Review only; do not rewrite the author's code unless asked.

1. Choose one supported scenario affected by the diff. Trace inputs, decision, effects and failure path.
2. Locate the rule that changed. Check whether another site must track it, including retries, cancellation and old callers.
3. Try a **real** variation: another already supported event, device, permission or failure. Which code must stay in sync? Can a caller accidentally bypass the invariant?
4. Check the opposite risk: could an added layer disappear without exposing a detail, breaking a contract or duplicating a decision?
5. Tie each finding to a location, observed consequence, smallest useful correction and a check. Distinguish an actual defect from maintenance risk. Don't block on alternative tastes.

Weak: “This violates SRP. Apply State.”

Useful: “The new retry branch clears the pending item but leaves the blocked producer waiting. The existing failure path releases it. Use the same release operation and test cancellation with a full queue.”

If a pattern and a local operation solve the same issue, recommend the local operation unless a supported variation needs the extra boundary. Do not request a rewrite of unrelated legacy code.
