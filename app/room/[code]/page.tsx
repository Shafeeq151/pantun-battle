"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PantunForm } from "@/components/PantunForm";
import { PantunCard } from "@/components/PantunCard";
import { VotePanel } from "@/components/VotePanel";
import { ResultsPanel } from "@/components/ResultsPanel";
import { getPlayerId, getPlayerName } from "@/lib/player";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export default function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = use(params);
  const router = useRouter();
  const code = rawCode.toUpperCase();

  const [playerId, setPlayerId] = useState("");
  const [playerName, setPlayerNameState] = useState("");
  const [hasVoted, setHasVoted] = useState(false);

  const room = useQuery(api.rooms.getRoom, { code });
  const entries = useQuery(
    api.rooms.getRoomEntries,
    room ? { roomId: room._id } : "skip"
  );

  const submitEntry = useMutation(api.entries.submitEntry);
  const voteMutation = useMutation(api.entries.vote);
  const reactMutation = useMutation(api.entries.react);
  const endBattle = useMutation(api.rooms.endBattle);

  useEffect(() => {
    setPlayerId(getPlayerId());
    setPlayerNameState(getPlayerName());
  }, []);

  if (room === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#0f0a1e] via-[#1a1035] to-[#0f0a1e]">
        <div className="text-amber-300 animate-pulse">Memuatkan...</div>
      </div>
    );
  }

  if (room === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-b from-[#0f0a1e] via-[#1a1035] to-[#0f0a1e]">
        <p className="text-amber-300">Bilik tidak dijumpai</p>
        <Button
          onClick={() => router.push("/")}
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10"
        >
          Kembali
        </Button>
      </div>
    );
  }

  const myEntry = entries?.find((e) => e.playerId === playerId);
  const isHost = room.hostId === playerId;
  const copyCode = () => {
    navigator.clipboard.writeText(code);
    toast.success("Kod bilik disalin!");
  };

  const handleSubmit = async (lines: string[]) => {
    try {
      await submitEntry({
        roomId: room._id,
        playerId,
        playerName,
        lines,
      });
      toast.success("Pantun dihantar!");
    } catch (e: any) {
      toast.error(e.message || "Gagal hantar pantun");
    }
  };

  const handleVote = async (entryId: Id<"entries">) => {
    try {
      await voteMutation({
        roomId: room._id,
        entryId,
        voterId: playerId,
      });
      setHasVoted(true);
      toast.success("Undi dihantar!");
    } catch (e: any) {
      if (e.message?.includes("already voted")) {
        setHasVoted(true);
      }
      toast.error(e.message || "Gagal mengundi");
    }
  };

  const handleReact = async (
    entryId: Id<"entries">,
    type: "kelakar" | "insaf" | "ngam"
  ) => {
    try {
      await reactMutation({ entryId, reactionType: type });
    } catch {
      toast.error("Gagal react");
    }
  };

  const handleEndBattle = async () => {
    try {
      await endBattle({ roomId: room._id, hostId: playerId });
    } catch (e: any) {
      toast.error(e.message || "Gagal tamatkan battle");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f0a1e] via-[#1a1035] to-[#0f0a1e] px-4 py-6">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mb-1 text-3xl">🌙</div>
          <h1 className="text-xl font-bold text-amber-300">Pantun Battle</h1>
          <div className="mt-2 flex items-center justify-center gap-2">
            <Badge
              className="cursor-pointer bg-white/10 text-white hover:bg-white/20 text-lg tracking-widest px-4 py-1"
              onClick={copyCode}
            >
              {code}
            </Badge>
            <button
              onClick={copyCode}
              className="text-xs text-white/40 hover:text-white/60"
            >
              Salin
            </button>
          </div>
          <Badge
            className={`mt-2 ${
              room.mode === "ramadan"
                ? "bg-amber-500/20 text-amber-300"
                : "bg-purple-500/20 text-purple-300"
            }`}
          >
            {room.mode === "ramadan" ? "Ramadan" : "Normal"}
          </Badge>
        </div>

        {/* Prompt card */}
        <Card className="mb-6 border-amber-400/20 bg-gradient-to-r from-amber-500/10 to-purple-500/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-amber-300/60">
              Tajuk Pantun
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold text-white">{room.prompt}</p>
          </CardContent>
        </Card>

        {/* State A: Waiting */}
        {room.status === "waiting" && (
          <div className="space-y-4">
            {/* Player slots */}
            <div className="flex justify-center gap-3">
              {[0, 1].map((slot) => {
                const entry = entries?.[slot];
                return (
                  <div
                    key={slot}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                      entry
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/5 text-white/30"
                    }`}
                  >
                    <div
                      className={`h-2 w-2 rounded-full ${
                        entry ? "bg-emerald-400 animate-pulse" : "bg-white/20"
                      }`}
                    />
                    {entry ? entry.playerName : `Pemain ${slot + 1}`}
                    {entry && (
                      <span className="text-xs text-emerald-400/60">
                        Siap!
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pantun form or waiting message */}
            {myEntry ? (
              <div className="text-center">
                <PantunCard
                  playerName={myEntry.playerName}
                  lines={myEntry.lines}
                  autoScoreTotal={myEntry.autoScoreTotal}
                  autoScoreBreakdown={myEntry.autoScoreBreakdown}
                  autoScoreTitle={myEntry.autoScoreTitle}
                />
                <p className="mt-3 text-sm text-amber-200/60 animate-pulse">
                  Menunggu lawan...
                </p>
              </div>
            ) : (
              <PantunForm onSubmit={handleSubmit} />
            )}
          </div>
        )}

        {/* State B: Voting */}
        {room.status === "voting" && entries && (
          <div className="space-y-4">
            <VotePanel
              entries={entries}
              playerId={playerId}
              hasVoted={hasVoted}
              roomMode={room.mode}
              onVote={handleVote}
              onReact={handleReact}
            />

            {isHost && (
              <div className="text-center">
                <Button
                  onClick={handleEndBattle}
                  variant="outline"
                  className="border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                >
                  Tamatkan Battle
                </Button>
              </div>
            )}
          </div>
        )}

        {/* State C: Results */}
        {room.status === "done" && entries && (
          <ResultsPanel
            entries={entries}
            roomMode={room.mode}
            prompt={room.prompt}
            onNewBattle={() => router.push("/")}
          />
        )}
      </div>
    </div>
  );
}
