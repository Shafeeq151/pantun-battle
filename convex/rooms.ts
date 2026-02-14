import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { RAMADAN_PROMPTS, NORMAL_PROMPTS } from "./prompts";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export const createRoom = mutation({
  args: {
    mode: v.union(v.literal("ramadan"), v.literal("normal")),
    hostId: v.string(),
    hostName: v.string(),
  },
  handler: async (ctx, args) => {
    const prompts =
      args.mode === "ramadan" ? RAMADAN_PROMPTS : NORMAL_PROMPTS;
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];

    let code = generateRoomCode();
    // Ensure unique code
    let existing = await ctx.db
      .query("rooms")
      .withIndex("by_code", (q) => q.eq("code", code))
      .first();
    while (existing) {
      code = generateRoomCode();
      existing = await ctx.db
        .query("rooms")
        .withIndex("by_code", (q) => q.eq("code", code))
        .first();
    }

    const roomId = await ctx.db.insert("rooms", {
      code,
      mode: args.mode,
      prompt,
      status: "waiting",
      hostId: args.hostId,
      createdAt: Date.now(),
    });

    return { roomId, code };
  },
});

export const getRoom = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("rooms")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
  },
});

export const getRoomEntries = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("entries")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();
  },
});

export const endBattle = mutation({
  args: {
    roomId: v.id("rooms"),
    hostId: v.string(),
  },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== args.hostId) throw new Error("Only host can end battle");
    if (room.status !== "voting") throw new Error("Battle not in voting phase");

    await ctx.db.patch(args.roomId, { status: "done" });
  },
});
