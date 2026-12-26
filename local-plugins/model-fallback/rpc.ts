import { Rpc } from "@opencode/plugin/rpc"

const stringField = { type: "string" } as const

export const ModelFallbackRpc = Rpc.define({
  id: "model-fallback",
  methods: {},
  events: {
    switched: {
      schema: {
        type: "object",
        properties: {
          sessionID: stringField,
          agent: stringField,
          from: stringField,
          to: stringField,
          cooldownMinutes: { type: "number" },
          restoresAt: { type: "number" },
        },
        required: ["sessionID", "agent", "from", "to", "cooldownMinutes", "restoresAt"],
        additionalProperties: false,
      },
    },
    exhausted: {
      schema: {
        type: "object",
        properties: {
          sessionID: stringField,
          agent: stringField,
          model: stringField,
        },
        required: ["sessionID", "agent", "model"],
        additionalProperties: false,
      },
    },
    restored: {
      schema: {
        type: "object",
        properties: {
          sessionID: stringField,
          agent: stringField,
          from: stringField,
          to: stringField,
        },
        required: ["sessionID", "agent", "from", "to"],
        additionalProperties: false,
      },
    },
  },
})
