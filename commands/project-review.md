---
description: Run Luno, Chisa, and Lucilla in parallel for a whole-project architecture, code-standards, and docs consistency review
agent: Hiyuki
---

# Project Review

Run one read-only review across three lanes: architecture, code quality, and docs. No fixes in this command.

## 1. Scope

- Target: $ARGUMENTS — a path, module, feature, or concern.
- If Target is empty, review the whole project from the workspace root.
- Resolve Target to concrete paths before dispatch.
- Carry any review goal from the conversation into every brief. If none is stated, the goal is a whole-project health check.
- If Target is ambiguous, ask the human one question and stop.

## 2. Dispatch three lanes in parallel

Emit all three `subagent` calls for `Luno`, `Chisa`, and `Lucilla` in ONE message. They run in background. Do not poll or sleep. Merge after all three completion notifications arrive. Include the absolute workspace path in each brief. Subagents inherit the session directory; the `subagent` tool has no `workspace` parameter, so do not pass a `workspace` argument to `subagent`.

If a lane fails or returns nothing usable, retry that lane once. If still unusable, record the coverage gap and continue.

Each brief MUST contain its own goal, context, constraints, and definition of done, and MUST state:

- Target scope and absolute workspace path, plus the conversation goal.
- Read-only static audit: no edits, no new files, no commits, no mutating commands, no test/build/lint runs that write caches. Verify by reading source and docs only. Anything that would need a run to confirm is a coverage gap, not a fix request.
- Read the project's `AGENTS.md`, `MEMORY.md` (if present), and existing docs first.
- Every finding: severity (`blocker` / `suggestion` / `nit`), evidence as `file:line`, why it matters.
- What is solid, open questions, real trade-offs.
- What was checked and what was not.
- Return: explicit assumptions, key decisions and why, open items.

Lanes:

- **Luno — architecture.** Decomposition, module/service boundaries, layering, dependency direction, coupling/cohesion, domain modeling, pattern fit, drift from the project's architecture decisions/docs, scaling and evolution risks. Judge against real constraints; label trade-offs as trade-offs, not defects.
- **Chisa — code quality and code-standards consistency.** Adherence to the project's own conventions and lint/type rules, naming, error handling, API contract consistency, tests, duplication/dead code, plus correctness, security, and performance issues in scope. Judge against the project's standards, not personal style. Chisa uses her agent's review format and ends with one verdict: `PASS` or `CHANGES-REQUESTED`. That verdict is lane-local and advisory for this audit: report it as `Chisa lane: PASS` or `Chisa lane: CHANGES-REQUESTED`. It does NOT open Hiyuki's quality-gate retry loop and does NOT authorize implementation.
- **Lucilla — documentation vs code.** README, API/architecture docs, runbooks, config/env/command docs, examples vs actual code; stale, missing, or contradictory docs. Verify every claim against source; cite the doc claim and the contradicting `file:line`.

## 3. Merge and report

When all three return:

1. Check claims against their output before repeating them as fact.
2. Merge findings; drop duplicates; keep each attributed to its author.
3. Separate confirmed issues from disputed items (reviewers disagree, or the fix needs a trade-off or design decision).
4. Present ONE consolidated report to the human: confirmed issues by severity, what is solid, coverage gaps, then disputed decisions.
5. For each disputed decision: options, trade-offs, and your recommendation.

The overall audit result is the merged findings plus disputed decisions — not an aggregate PASS/CHANGES-REQUESTED.

## 4. Stop for the human

- The `Chisa lane: CHANGES-REQUESTED` verdict is advisory. Even on `CHANGES-REQUESTED`, record findings and stop for the human.
- Do NOT implement fixes. Do NOT dispatch implementers or follow-up subagents. This covers fixes after the report; it does not block the one allowed retry of a failed reviewer lane from section 2.
- Hand the report over and wait for the human's decision.
- Disputed decisions go to the human; they are not yours to settle.
- Start normal work only after the human answers in this conversation.
