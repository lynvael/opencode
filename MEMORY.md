# MEMORY

## Model fallback (2026-12-26)

- Decision: no aggregator/router/proxy. User rejected it; fallback is a local opencode plugin.
- opencode v2.5.1 has no native fallback (feature requests #7602, #25150, #48991; PR #68447 open). A plugin can do it: `ctx.session.hook("retry")` + `ctx.session.switchModel({sessionID, model})`, then force `event.decision = {retry:true, delay:0}` so the retry loop re-resolves the session model (`context.select`). `experimental.model.resolve` only switches within the same provider.
- Plugin: `local-plugins/model-fallback/{index.ts,rpc.ts,tui.tsx}`, configured via `plugins` entry in `opencode.jsonc`. Do NOT move it under `plugins/` — that dir is auto-discovered (double load). Local dir root files `index.ts`/`tui.tsx`/`rpc.ts` resolve without package.json.
- Options: `cooldownMinutes: 30`; `chains.Luno.fallback = "opencode-go/deepseek-v4.1-flash"`, `chains.Chisa.fallback = "frankrg/FrankAI"`. Primary is read from agent config (`ctx.agent.get`), not hardcoded.
- Behavior: only limits trigger (status 429 or error.type in provider.rate-limit/quota/free-limit/go-limit/budget-limit/model-budget-limit/chatgpt-limit/chatgpt-workspace-limit). Fallback limit → `{retry:false}` (stop) + toast. After 30 min, next prompt (`session.hook("prompt")`) restores the currently configured primary. Manual model/agent change clears state; never overwritten. TUI toast via RPC events (`switched`/`exhausted`/`restored`).
- Gotchas: `switchModel` is persistent (session stays on fallback); native retry hook is not called once the 11-attempt/step retry schedule is exhausted; RPC events are live-only; no `tsc` in environment (verification via Node type-stripping harness in C:/Temp + reload log); TUI part loads on TUI start/reload; durable event sequence is `payload.durable.seq`.
- User preference: only usage limits handled; 30-min cooldown; TUI notification in Russian; stop when fallback limits run out. Reviewed by Chisa (3 rounds, PASS).
