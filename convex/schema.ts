import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  rooms: defineTable({
    code: v.string(),
    mode: v.union(v.literal("ramadan"), v.literal("normal")),
    prompt: v.string(),
    status: v.union(
      v.literal("waiting"),
      v.literal("voting"),
      v.literal("done")
    ),
    hostId: v.string(),
    createdAt: v.number(),
    votingStartedAt: v.optional(v.number()),
  }).index("by_code", ["code"]),

  entries: defineTable({
    roomId: v.id("rooms"),
    playerId: v.string(),
    playerName: v.string(),
    lines: v.array(v.string()),
    submittedAt: v.number(),
    voteCount: v.number(),
    reactions: v.object({
      kelakar: v.number(),
      insaf: v.number(),
      ngam: v.number(),
    }),
    autoScoreTotal: v.optional(v.number()),
    autoScoreBreakdown: v.optional(
      v.object({
        structure: v.number(),
        rhyme: v.number(),
        keywords: v.number(),
      })
    ),
    autoScoreTitle: v.optional(v.string()),
  }).index("by_room", ["roomId"]),

  votes: defineTable({
    roomId: v.id("rooms"),
    voterId: v.string(),
    entryId: v.id("entries"),
  })
    .index("by_room_voter", ["roomId", "voterId"]),
});
