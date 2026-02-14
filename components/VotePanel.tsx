"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PantunCard } from "./PantunCard";
import { Doc, Id } from "@/convex/_generated/dataModel";

interface VotePanelProps {
  entries: Doc<"entries">[];
  playerId: string;
  hasVoted: boolean;
  roomMode: "ramadan" | "normal";
  onVote: (entryId: Id<"entries">) => void;
  onReact: (entryId: Id<"entries">, type: "kelakar" | "insaf" | "ngam") => void;
}

const REACTION_CONFIG = {
  kelakar: { label: "Kelakar", emoji: "😂" },
  insaf: { label: "Insaf", emoji: "🤲" },
  ngam: { label: "Ngam Ramadan", emoji: "🌙" },
};

export function VotePanel({
  entries,
  playerId,
  hasVoted,
  roomMode,
  onVote,
  onReact,
}: VotePanelProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-center text-lg font-bold text-amber-300">
        Masa Mengundi!
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry._id} className="space-y-3">
            <PantunCard
              playerName={entry.playerName}
              lines={entry.lines}
              voteCount={entry.voteCount}
              autoScoreTotal={entry.autoScoreTotal}
              autoScoreBreakdown={entry.autoScoreBreakdown}
              autoScoreTitle={entry.autoScoreTitle}
            />

            {/* Vote button */}
            {!hasVoted && entry.playerId !== playerId && (
              <Button
                onClick={() => onVote(entry._id)}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700"
              >
                Undi {entry.playerName}
              </Button>
            )}
            {!hasVoted && entry.playerId === playerId && (
              <p className="text-center text-xs text-white/40">
                Tak boleh undi sendiri
              </p>
            )}
            {hasVoted && (
              <p className="text-center text-xs text-emerald-400/70">
                Undi telah dihantar
              </p>
            )}

            {/* Reactions */}
            <div className="flex flex-wrap justify-center gap-2">
              {Object.entries(REACTION_CONFIG).map(([key, config]) => {
                if (key === "ngam" && roomMode !== "ramadan") return null;
                const count =
                  entry.reactions[key as keyof typeof entry.reactions];
                return (
                  <button
                    key={key}
                    onClick={() =>
                      onReact(
                        entry._id,
                        key as "kelakar" | "insaf" | "ngam"
                      )
                    }
                    className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs transition-all hover:bg-white/10 active:scale-95"
                  >
                    <span>{config.emoji}</span>
                    <span className="text-white/70">{config.label}</span>
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0"
                      >
                        {count}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
