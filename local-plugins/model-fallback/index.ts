import { Plugin } from "@opencode/plugin"
import { ModelFallbackRpc } from "./rpc"

interface ModelRef {
  providerID: string
  id: string
  variant?: string
}

interface Chain {
  fallback: ModelRef
}

interface SessionState {
  agent: string
  primary: ModelRef
  fallback: ModelRef
  switchedAt: number
  pending: boolean
  /** Durable session event sequence of the model.selected event produced by our failover switch. */
  switchSeq?: number
}

interface LiveSession {
  agent?: unknown
  model?: unknown
}

interface OwnMarker {
  ref: ModelRef
  expiresAt: number
}

const DEFAULT_COOLDOWN_MINUTES = 30
const DUPLICATE_WINDOW_MS = 5_000
const OWN_SWITCH_TTL_MS = 10_000
const STORAGE_PREFIX = "session:"
const MODEL_SELECTED_EVENT = "session.model.selected"
const AGENT_SELECTED_EVENT = "session.agent.selected"

const LIMIT_ERROR_TYPES = new Set([
  "provider.rate-limit",
  "provider.quota",
  "provider.free-limit",
  "provider.go-limit",
  "provider.budget-limit",
  "provider.model-budget-limit",
  "provider.chatgpt-limit",
  "provider.chatgpt-workspace-limit",
])

function isLimitError(error: { type?: string; status?: number } | undefined): boolean {
  if (!error) return false
  if (error.status === 429) return true
  return typeof error.type === "string" && LIMIT_ERROR_TYPES.has(error.type)
}

function parseModelRef(value: unknown): ModelRef | undefined {
  if (typeof value === "string") {
    const hash = value.indexOf("#")
    const base = hash === -1 ? value : value.slice(0, hash)
    const variant = hash === -1 ? undefined : value.slice(hash + 1)
    const slash = base.indexOf("/")
    if (slash <= 0 || slash === base.length - 1) return undefined
    return {
      providerID: base.slice(0, slash),
      id: base.slice(slash + 1),
      ...(variant ? { variant } : {}),
    }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined
  const record = value as Record<string, unknown>
  const providerID = typeof record.providerID === "string" && record.providerID ? record.providerID : undefined
  const id =
    typeof record.id === "string" && record.id
      ? record.id
      : typeof record.model === "string" && record.model
        ? record.model
        : undefined
  const variant = typeof record.variant === "string" && record.variant ? record.variant : undefined
  if (!providerID || !id) return undefined
  return { providerID, id, ...(variant ? { variant } : {}) }
}

function cleanRef(ref: ModelRef): ModelRef {
  return { providerID: ref.providerID, id: ref.id, ...(ref.variant ? { variant: ref.variant } : {}) }
}

// Mirrors how OpenCode compares model selections: an absent variant is the "default" variant.
function sameSelection(a: ModelRef | undefined, b: ModelRef | undefined): boolean {
  if (!a || !b) return false
  return (
    a.providerID === b.providerID &&
    a.id === b.id &&
    (a.variant ?? "default") === (b.variant ?? "default")
  )
}

function sameModelID(a: ModelRef | undefined, b: ModelRef | undefined): boolean {
  return !!a && !!b && a.providerID === b.providerID && a.id === b.id
}

function formatModel(ref: ModelRef): string {
  return `${ref.providerID}/${ref.id}${ref.variant ? `#${ref.variant}` : ""}`
}

function parseCooldownMinutes(value: unknown): number {
  const minutes = Number(value)
  return Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_COOLDOWN_MINUTES
}

function parseChains(value: unknown): Map<string, Chain> {
  const chains = new Map<string, Chain>()
  if (!value || typeof value !== "object" || Array.isArray(value)) return chains
  for (const [agentID, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue
    const fallback = parseModelRef((entry as Record<string, unknown>).fallback)
    if (fallback) chains.set(agentID, { fallback })
  }
  return chains
}

function parseState(raw: unknown): SessionState | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined
  const record = raw as Record<string, unknown>
  const agent = typeof record.agent === "string" && record.agent ? record.agent : undefined
  const primary = parseModelRef(record.primary)
  const fallback = parseModelRef(record.fallback)
  const switchedAt =
    typeof record.switchedAt === "number" && Number.isFinite(record.switchedAt) ? record.switchedAt : undefined
  const switchSeq =
    typeof record.switchSeq === "number" && Number.isFinite(record.switchSeq) ? record.switchSeq : undefined
  if (!agent || !primary || !fallback || switchedAt === undefined) return undefined
  return {
    agent,
    primary,
    fallback,
    switchedAt,
    pending: record.pending === true,
    ...(switchSeq === undefined ? {} : { switchSeq }),
  }
}

function storageKey(sessionID: string): string {
  return `${STORAGE_PREFIX}${sessionID}`
}

function agentMatches(session: LiveSession, agentID: string): boolean {
  return typeof session.agent !== "string" || session.agent === agentID
}

// Whether the live session still points at the selection that produced the failed attempt.
// A missing session.model means no stored override, so there is nothing that contradicts the attempt.
function sessionMatchesAttempt(session: LiveSession, agentID: string, attemptModel: ModelRef): boolean {
  if (!agentMatches(session, agentID)) return false
  if (session.model === undefined || session.model === null) return true
  return sameSelection(parseModelRef(session.model), attemptModel)
}

function sessionOnTrackedFallback(session: LiveSession, state: SessionState): boolean {
  if (!agentMatches(session, state.agent)) return false
  if (session.model === undefined || session.model === null) return false
  return sameSelection(parseModelRef(session.model), state.fallback)
}

export default Plugin.define({
  id: "model-fallback",
  async setup(ctx) {
    const cooldownMinutes = parseCooldownMinutes(ctx.options.cooldownMinutes)
    const cooldownMs = cooldownMinutes * 60_000
    const chains = parseChains(ctx.options.chains)
    if (chains.size === 0) return

    const registration = await ctx.rpc.register(ModelFallbackRpc, {})

    const locks = new Map<string, Promise<void>>()
    const withSessionLock = async <T>(sessionID: string, run: () => Promise<T>): Promise<T> => {
      const previous = locks.get(sessionID) ?? Promise.resolve()
      const next = previous.then(run, run)
      const tail = next.then(
        () => undefined,
        () => undefined,
      )
      locks.set(sessionID, tail)
      try {
        return await next
      } finally {
        if (locks.get(sessionID) === tail) locks.delete(sessionID)
      }
    }

    const ownMarkers = new Map<string, OwnMarker[]>()
    const activeMarkers = (sessionID: string, now: number): OwnMarker[] => {
      const list = (ownMarkers.get(sessionID) ?? []).filter((marker) => marker.expiresAt > now)
      if (list.length > 0) ownMarkers.set(sessionID, list)
      else ownMarkers.delete(sessionID)
      return list
    }
    const addOwnMarker = (sessionID: string, ref: ModelRef) => {
      const now = Date.now()
      const list = activeMarkers(sessionID, now)
      list.push({ ref: cleanRef(ref), expiresAt: now + OWN_SWITCH_TTL_MS })
      ownMarkers.set(sessionID, list)
    }
    const removeOwnMarker = (sessionID: string, ref: ModelRef) => {
      const now = Date.now()
      const list = activeMarkers(sessionID, now)
      const index = list.findIndex((marker) => sameSelection(marker.ref, ref))
      if (index >= 0) list.splice(index, 1)
      if (list.length > 0) ownMarkers.set(sessionID, list)
      else ownMarkers.delete(sessionID)
    }
    const takeOwnMarker = (sessionID: string, ref: ModelRef | undefined): boolean => {
      if (!ref) return false
      const now = Date.now()
      const list = activeMarkers(sessionID, now)
      const index = list.findIndex((marker) => sameSelection(marker.ref, ref))
      if (index < 0) return false
      list.splice(index, 1)
      if (list.length > 0) ownMarkers.set(sessionID, list)
      else ownMarkers.delete(sessionID)
      return true
    }

    const readRawState = async (sessionID: string): Promise<SessionState | undefined> => {
      try {
        return parseState(await ctx.storage.get(storageKey(sessionID)))
      } catch (error) {
        console.error("model-fallback: failed to read session state", error)
        return undefined
      }
    }

    const persistState = async (sessionID: string, state: SessionState): Promise<boolean> => {
      try {
        await ctx.storage.set(storageKey(sessionID), JSON.parse(JSON.stringify(state)))
        return true
      } catch (error) {
        console.error("model-fallback: failed to persist session state", error)
        return false
      }
    }

    const clearState = async (sessionID: string): Promise<void> => {
      try {
        await ctx.storage.remove(storageKey(sessionID))
      } catch (error) {
        console.error("model-fallback: failed to clear session state", error)
      }
    }

    // A pending record is only trusted when the live session actually landed on the tracked fallback.
    const readState = async (sessionID: string, session: LiveSession): Promise<SessionState | undefined> => {
      const state = await readRawState(sessionID)
      if (!state) return undefined
      if (!state.pending) return state
      if (sessionOnTrackedFallback(session, state)) {
        const confirmed: SessionState = { ...state, pending: false }
        await persistState(sessionID, confirmed)
        return confirmed
      }
      await clearState(sessionID)
      return undefined
    }

    const fetchSession = async (sessionID: string): Promise<LiveSession | undefined> => {
      try {
        return (await ctx.session.get({ sessionID })) as LiveSession
      } catch (error) {
        console.error(`model-fallback: failed to read session ${sessionID}`, error)
        return undefined
      }
    }

    const fetchAgentPrimary = async (agentID: string): Promise<ModelRef | undefined> => {
      try {
        const result = await ctx.agent.get({ agentID })
        const info = (result as { data?: unknown })?.data ?? result
        return parseModelRef((info as { model?: unknown } | undefined)?.model)
      } catch (error) {
        console.error(`model-fallback: failed to load agent ${agentID}`, error)
        return undefined
      }
    }

    const emitSwitched = async (data: {
      sessionID: string
      agent: string
      from: string
      to: string
      cooldownMinutes: number
      restoresAt: number
    }) => {
      try {
        await registration.events.emit("switched", data)
      } catch (error) {
        console.error("model-fallback: failed to emit switched event", error)
      }
    }

    const emitExhausted = async (data: { sessionID: string; agent: string; model: string }) => {
      try {
        await registration.events.emit("exhausted", data)
      } catch (error) {
        console.error("model-fallback: failed to emit exhausted event", error)
      }
    }

    const emitRestored = async (data: { sessionID: string; agent: string; from: string; to: string }) => {
      try {
        await registration.events.emit("restored", data)
      } catch (error) {
        console.error("model-fallback: failed to emit restored event", error)
      }
    }

    const lastExhaustedAt = new Map<string, number>()

    const handleSelectionEvent = async (event: unknown) => {
      try {
        const payload = event as {
          type?: unknown
          durable?: { seq?: unknown }
          data?: { sessionID?: unknown; model?: unknown; agent?: unknown }
        }
        const data = payload.data
        const sessionID = typeof data?.sessionID === "string" ? data.sessionID : undefined
        if (!sessionID) return
        const seq =
          typeof payload.durable?.seq === "number" && Number.isFinite(payload.durable.seq)
            ? payload.durable.seq
            : undefined

        if (payload.type === AGENT_SELECTED_EVENT) {
          const agent = typeof data?.agent === "string" ? data.agent : undefined
          await withSessionLock(sessionID, async () => {
            const state = await readRawState(sessionID)
            if (!state) return
            if (seq !== undefined && state.switchSeq !== undefined && seq <= state.switchSeq) return
            if (agent === state.agent) return
            if (state.switchSeq === undefined || seq === undefined) {
              const session = await fetchSession(sessionID)
              if (!session) return
              if (agentMatches(session, state.agent)) return
            }
            await clearState(sessionID)
          })
          return
        }

        if (payload.type === MODEL_SELECTED_EVENT) {
          const model = parseModelRef(data?.model)
          await withSessionLock(sessionID, async () => {
            const own = takeOwnMarker(sessionID, model)
            const state = await readRawState(sessionID)
            if (!state) return
            if (own) {
              if (model && sameSelection(model, state.fallback) && seq !== undefined && state.switchSeq !== seq) {
                await persistState(sessionID, { ...state, switchSeq: seq })
              }
              return
            }
            if (model && sameSelection(model, state.fallback)) {
              if (seq !== undefined && (state.switchSeq === undefined || seq > state.switchSeq)) {
                await persistState(sessionID, { ...state, switchSeq: seq })
              }
              return
            }
            // A selection event whose sequence precedes the failover switch describes an older
            // selection and must not invalidate the cooldown recorded by the switch.
            if (seq !== undefined && state.switchSeq !== undefined && seq <= state.switchSeq) return
            if (state.switchSeq === undefined || seq === undefined) {
              const session = await fetchSession(sessionID)
              if (!session) return
              if (sessionOnTrackedFallback(session, state)) return
            }
            await clearState(sessionID)
          })
        }
      } catch (error) {
        console.error("model-fallback: selection event handler failed", error)
      }
    }

    const eventController = new AbortController()
    void (async () => {
      try {
        const events = ctx.event.subscribe({
          types: [MODEL_SELECTED_EVENT, AGENT_SELECTED_EVENT],
          signal: eventController.signal,
        })
        for await (const event of events) await handleSelectionEvent(event)
      } catch (error) {
        if (!eventController.signal.aborted) console.error("model-fallback: event subscription failed", error)
      }
    })()

    await ctx.session.hook("retry", async (event) => {
      try {
        const agentID = String(event.agent)
        const chain = chains.get(agentID)
        if (!chain) return
        if (!isLimitError(event.error)) return

        const sessionID = String(event.sessionID)
        await withSessionLock(sessionID, async () => {
          const current = parseModelRef(event.model)
          if (!current) return
          const session = await fetchSession(sessionID)
          if (!session) return

          let state = await readState(sessionID, session)
          if (state && !sessionOnTrackedFallback(session, state)) {
            await clearState(sessionID)
            state = undefined
          }

          // Fallback itself hit a limit: stop, keep the cooldown record for a later restore.
          if (sameModelID(current, chain.fallback)) {
            if (!sessionMatchesAttempt(session, agentID, current)) {
              if (state) await clearState(sessionID)
              return
            }
            event.decision = { retry: false }
            const key = `${sessionID}|${chain.fallback.providerID}/${chain.fallback.id}`
            const now = Date.now()
            const last = lastExhaustedAt.get(key)
            if (last === undefined || now - last >= DUPLICATE_WINDOW_MS) {
              lastExhaustedAt.set(key, now)
              await emitExhausted({ sessionID, agent: agentID, model: formatModel(chain.fallback) })
            }
            return
          }

          // Duplicate fire for the failure that already switched this session: only continue when
          // the live session is still on the tracked fallback.
          const now = Date.now()
          if (
            state &&
            state.agent === agentID &&
            sameSelection(state.fallback, chain.fallback) &&
            sameSelection(current, state.primary) &&
            now - state.switchedAt < DUPLICATE_WINDOW_MS &&
            sessionOnTrackedFallback(session, state)
          ) {
            event.decision = { retry: true, delay: 0 }
            return
          }

          // A stale failed attempt must not override a newer manual selection.
          if (!sessionMatchesAttempt(session, agentID, current)) {
            if (state) await clearState(sessionID)
            return
          }

          const agentModel = await fetchAgentPrimary(agentID)
          if (!agentModel || !sameSelection(current, agentModel)) return

          const fallback = cleanRef(chain.fallback)
          const primary = cleanRef(agentModel)
          const pendingState: SessionState = {
            agent: agentID,
            primary,
            fallback,
            switchedAt: Date.now(),
            pending: true,
          }
          if (!(await persistState(sessionID, pendingState))) return

          // Re-read right before switching: a manual selection made while the pending write was
          // in flight must win, so drop the pending record and leave the retry decision alone.
          const recheck = await fetchSession(sessionID)
          if (!recheck) {
            await clearState(sessionID)
            return
          }
          if (!sessionMatchesAttempt(recheck, agentID, current)) {
            await clearState(sessionID)
            return
          }

          addOwnMarker(sessionID, fallback)
          try {
            await ctx.session.switchModel({ sessionID, model: fallback })
          } catch (error) {
            console.error(`model-fallback: failed to switch model for session ${sessionID}`, error)
            removeOwnMarker(sessionID, fallback)
            await clearState(sessionID)
            return
          }

          const switchedAt = Date.now()
          const confirmedState: SessionState = { ...pendingState, switchedAt, pending: false }
          await persistState(sessionID, confirmedState)
          event.decision = { retry: true, delay: 0 }
          await emitSwitched({
            sessionID,
            agent: agentID,
            from: formatModel(primary),
            to: formatModel(fallback),
            cooldownMinutes,
            restoresAt: switchedAt + cooldownMs,
          })
        })
      } catch (error) {
        console.error("model-fallback: retry hook failed", error)
      }
    })

    await ctx.session.hook("prompt", async (event) => {
      try {
        const sessionID = String(event.sessionID)
        await withSessionLock(sessionID, async () => {
          const session = await fetchSession(sessionID)
          if (!session) return
          let state = await readState(sessionID, session)
          if (!state) return
          if (!sessionOnTrackedFallback(session, state)) {
            await clearState(sessionID)
            return
          }
          if (Date.now() - state.switchedAt < cooldownMs) return

          const primary = await fetchAgentPrimary(state.agent)
          if (!primary) return

          const freshSession = await fetchSession(sessionID)
          if (!freshSession) return
          if (!sessionOnTrackedFallback(freshSession, state)) {
            await clearState(sessionID)
            return
          }

          addOwnMarker(sessionID, primary)
          try {
            await ctx.session.switchModel({ sessionID, model: cleanRef(primary) })
          } catch (error) {
            console.error(`model-fallback: failed to restore model for session ${sessionID}`, error)
            removeOwnMarker(sessionID, primary)
            return
          }
          await clearState(sessionID)
          removeOwnMarker(sessionID, primary)
          await emitRestored({
            sessionID,
            agent: state.agent,
            from: formatModel(state.fallback),
            to: formatModel(primary),
          })
        })
      } catch (error) {
        console.error("model-fallback: prompt hook failed", error)
      }
    })

    return async () => {
      eventController.abort()
      try {
        await registration.dispose()
      } catch (error) {
        console.error("model-fallback: failed to dispose RPC registration", error)
      }
    }
  },
})
