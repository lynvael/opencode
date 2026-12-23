---
name: code-review
description: Review code changes for security, performance, and correctness. Trigger with a PR URL or diff, "review this before I merge", "is this code safe?", or when checking a change for N+1 queries, injection risks, missing edge cases, or error handling gaps.
license: Apache-2.0
metadata:
  source: anthropics/knowledge-work-plugins
  adapted-for: opencode
---

# Code Review

Review code changes with a structured lens on security, performance, correctness, and maintainability.

## Usage

Review the provided code changes — a diff, PR URL, or file paths. If no specific file or URL is provided, ask what to review.

## How It Works

- Security audit (OWASP top 10, injection, auth)
- Performance review (N+1, memory leaks, complexity)
- Correctness (edge cases, error handling, race conditions)
- Maintainability (naming, structure, readability)
- Actionable suggestions with code examples

When source control, a tracker, or a knowledge base is available, use it to pull the diff, check CI, link findings to tickets, and check team coding standards.

## Review Dimensions

### Security
- SQL injection, XSS, CSRF
- Authentication and authorization flaws
- Secrets or credentials in code
- Insecure deserialization
- Path traversal
- SSRF

### Performance
- N+1 queries
- Unnecessary memory allocations
- Algorithmic complexity (O(n²) in hot paths)
- Missing database indexes
- Unbounded queries or loops
- Resource leaks

### Correctness
- Edge cases (empty input, null, overflow)
- Race conditions and concurrency issues
- Error handling and propagation
- Off-by-one errors
- Type safety

### Maintainability
- Naming clarity
- Single responsibility
- Duplication
- Test coverage
- Documentation for non-obvious logic

## Output

```markdown
## Code Review: [PR title or file]

### Summary
[1-2 sentence overview of the changes and overall quality]

### Critical Issues
| # | File | Line | Issue | Severity |
|---|------|------|-------|----------|
| 1 | [file] | [line] | [description] | 🔴 Critical |

### Suggestions
| # | File | Line | Suggestion | Category |
|---|------|------|------------|----------|
| 1 | [file] | [line] | [description] | Performance |

### What Looks Good
- [Positive observations]

### Verdict
[PASS / CHANGES-REQUESTED]
```

## Additional Context

When available, pull the PR diff from source control, check CI status and test results, verify the change addresses the stated requirements, and cross-check findings against team coding standards.

## Tips

1. **Provide context** — "This is a hot path" or "This handles PII" helps me focus.
2. **Specify concerns** — "Focus on security" narrows the review.
3. **Include tests** — I'll check test coverage and quality too.
