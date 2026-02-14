import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { scorePantun } from "./scoring";

export const submitEntry = mutation({
  args: {
    roomId: v.id("rooms"),
    playerId: v.string(),
    playerName: v.string(),
    lines: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.lines.length !== 4) {
      throw new Error("Pantun must have exactly 4 lines");
    }
    for (const line of args.lines) {
      if (line.trim().length === 0) {
        throw new Error("All lines must be filled in");
      }
    }

    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");
    if (room.status !== "waiting") throw new Error("Room is not accepting entries");

    // Check if player already submitted
    const existing = await ctx.db
      .query("entries")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    if (existing.find((e) => e.playerId === args.playerId)) {
      throw new Error("You already submitted a pantun");
    }

    if (existing.length >= 2) {
      throw new Error("Room is full");
    }

    const score = scorePantun(args.lines, room.mode);

    const entryId = await ctx.db.insert("entries", {
      roomId: args.roomId,
      playerId: args.playerId,
      playerName: args.playerName,
      lines: args.lines,
      submittedAt: Date.now(),
      voteCount: 0,
      reactions: { kelakar: 0, insaf: 0, ngam: 0 },
      autoScoreTotal: score.total,
      autoScoreBreakdown: score.breakdown,
      autoScoreTitle: score.title,
    });

    // Auto-transition to voting if 2 entries
    if (existing.length === 1) {
      await ctx.db.patch(args.roomId, {
        status: "voting",
        votingStartedAt: Date.now(),
      });
    }

    return entryId;
  },
});

export const vote = mutation({
  args: {
    roomId: v.id("rooms"),
    entryId: v.id("entries"),
    voterId: v.string(),
  },
  handler: async (ctx, args) => {
    // Enforce 1 vote per voter per room
    const existingVote = await ctx.db
      .query("votes")
      .withIndex("by_room_voter", (q) =>
        q.eq("roomId", args.roomId).eq("voterId", args.voterId)
      )
      .first();

    if (existingVote) {
      throw new Error("You already voted in this room");
    }

    await ctx.db.insert("votes", {
      roomId: args.roomId,
      voterId: args.voterId,
      entryId: args.entryId,
    });

    const entry = await ctx.db.get(args.entryId);
    if (!entry) throw new Error("Entry not found");

    await ctx.db.patch(args.entryId, {
      voteCount: entry.voteCount + 1,
    });
  },
});

export const react = mutation({
  args: {
    entryId: v.id("entries"),
    reactionType: v.union(
      v.literal("kelakar"),
      v.literal("insaf"),
      v.literal("ngam")
    ),
  },
  handler: async (ctx, args) => {
    const entry = await ctx.db.get(args.entryId);
    if (!entry) throw new Error("Entry not found");

    await ctx.db.patch(args.entryId, {
      reactions: {
        ...entry.reactions,
        [args.reactionType]: entry.reactions[args.reactionType] + 1,
      },
    });
  },
});
