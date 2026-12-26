import { Plugin } from "@opencode/plugin/tui"
import { ModelFallbackRpc } from "./rpc"

const DEFAULT_COOLDOWN_MINUTES = 30

function cooldownFromOptions(options: Readonly<Record<string, any>>): number {
  const minutes = Number(options?.cooldownMinutes)
  return Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_COOLDOWN_MINUTES
}

function formatLocalTime(ms: number): string | undefined {
  if (!Number.isFinite(ms)) return undefined
  const date = new Date(ms)
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${hours}:${minutes}`
}

export default Plugin.define({
  id: "model-fallback.tui",
  setup(context) {
    const showToast = (options: {
      title: string
      message: string
      variant: "info" | "success" | "warning" | "error"
      duration: number
      sessionID?: string
    }) => {
      try {
        context.ui.toast.show(options)
      } catch (error) {
        console.error("model-fallback: failed to show toast", error)
      }
    }

    try {
      const rpc = context.client.rpc(ModelFallbackRpc)

      const offSwitched = rpc.events.on("switched", (event) => {
        const data = event.data as {
          sessionID?: unknown
          agent?: unknown
          from?: unknown
          to?: unknown
          cooldownMinutes?: unknown
          restoresAt?: unknown
        }
        const sessionID = typeof data.sessionID === "string" ? data.sessionID : undefined
        const agent = typeof data.agent === "string" ? data.agent : "агент"
        const from = typeof data.from === "string" ? data.from : "основная модель"
        const to = typeof data.to === "string" ? data.to : "резервная модель"
        const cooldown =
          typeof data.cooldownMinutes === "number" && Number.isFinite(data.cooldownMinutes)
            ? data.cooldownMinutes
            : cooldownFromOptions(context.options)
        const restoreAt = typeof data.restoresAt === "number" ? formatLocalTime(data.restoresAt) : undefined
        showToast({
          title: "Model fallback",
          message: `Агент ${agent}: лимит ${from} — переключено на ${to}. Возврат на ${from} при следующем промпте после ${restoreAt ?? "окончания кулдауна"} (через ${cooldown} мин).`,
          variant: "warning",
          duration: 8000,
          ...(sessionID ? { sessionID } : {}),
        })
      })

      const offExhausted = rpc.events.on("exhausted", (event) => {
        const data = event.data as { sessionID?: unknown; agent?: unknown; model?: unknown }
        const sessionID = typeof data.sessionID === "string" ? data.sessionID : undefined
        const agent = typeof data.agent === "string" ? data.agent : "агент"
        const model = typeof data.model === "string" ? data.model : "резервная модель"
        showToast({
          title: "Model fallback",
          message: `Агент ${agent}: лимит на резервной модели ${model} тоже исчерпан — выполнение остановлено.`,
          variant: "warning",
          duration: 8000,
          ...(sessionID ? { sessionID } : {}),
        })
      })

      const offRestored = rpc.events.on("restored", (event) => {
        const data = event.data as { sessionID?: unknown; agent?: unknown; from?: unknown; to?: unknown }
        const sessionID = typeof data.sessionID === "string" ? data.sessionID : undefined
        const agent = typeof data.agent === "string" ? data.agent : "агент"
        const to = typeof data.to === "string" ? data.to : "основная модель"
        showToast({
          title: "Model fallback",
          message: `Агент ${agent}: возвращено на основную модель ${to}.`,
          variant: "success",
          duration: 6000,
          ...(sessionID ? { sessionID } : {}),
        })
      })

      return () => {
        offSwitched?.()
        offExhausted?.()
        offRestored?.()
      }
    } catch (error) {
      console.error("model-fallback: failed to subscribe to RPC events", error)
    }
  },
})
