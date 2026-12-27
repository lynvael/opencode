# MEMORY

## Model fallback

- opencode has no built-in model fallback.
- User rejected an aggregator, router, or proxy; fallback is a local opencode plugin.
- Only usage limits trigger fallback.
- Exhausted fallback limits stop the session and show a Russian TUI toast.
- Cooldown is 30 minutes.
- Next prompt after cooldown restores the configured primary.
- Fallback is persistent per session.
- Manual model or agent change clears fallback state and is never overwritten.
- Native retry hook does not fire once the retry schedule is exhausted.
- No TypeScript compiler in environment; verify with Node type stripping.

## Known upstream gotchas

- Subagent resume is broken upstream (through v2.6.6): the model sees the subagent session-id schema as pattern `^ses`, emits the literal `ses`, passes validation, then fails with `Subagent session not found: ses`; no release fix yet. Workaround: spawn a fresh subagent, or resume through the CLI with the full id.

## Agent team

- Architecture gate: Luno is used only for new decisions that change boundaries, shared contracts, foundational technology, or are costly to reverse; executing accepted decisions goes to the owning specialist.
- Luno recommends; the human approves consequential trade-offs.
- Review is risk-tiered and once per integrated change: Low skips Chisa, Medium gets focused review, High gets full review; max 3 rounds; verification comes before review.
- Specialists lack question/subagent tools: they finish work and return disputed points in the final report; Hiyuki resolves or routes.
- Agent prompts are global: no project-specific assumptions belong in them.
- Most agents share deepseek-v4.1-flash; only Luno runs gpt-6.3-astra; model diversity cannot be increased much (user constraint).
- Morney owns backend/API implementation within a service; Lynae owns UI implementation; indexes/tuning/migrations are Shoki's; infra/CI is Aemeath's; measured or suspected web perf is Zani's.
