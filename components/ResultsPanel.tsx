"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PantunCard } from "./PantunCard";
import { Doc } from "@/convex/_generated/dataModel";

interface ResultsPanelProps {
  entries: Doc<"entries">[];
  roomMode: "ramadan" | "normal";
  prompt: string;
  onNewBattle: () => void;
}

function getBadges(entries: Doc<"entries">[], mode: "ramadan" | "normal") {
  const badges: { playerName: string; badge: string; emoji: string }[] = [];

  // Most insaf reactions
  const mostInsaf = [...entries].sort(
    (a, b) => b.reactions.insaf - a.reactions.insaf
  )[0];
  if (mostInsaf && mostInsaf.reactions.insaf > 0) {
    badges.push({
      playerName: mostInsaf.playerName,
      badge: "Insaf King/Queen",
      emoji: "🤲",
    });
  }

  // Most kelakar reactions
  const mostKelakar = [...entries].sort(
    (a, b) => b.reactions.kelakar - a.reactions.kelakar
  )[0];
  if (mostKelakar && mostKelakar.reactions.kelakar > 0) {
    badges.push({
      playerName: mostKelakar.playerName,
      badge: "Lawak Bazaar",
      emoji: "😂",
    });
  }

  // Ramadan-specific badge
  if (mode === "ramadan") {
    const mostNgam = [...entries].sort(
      (a, b) => b.reactions.ngam - a.reactions.ngam
    )[0];
    if (mostNgam && mostNgam.reactions.ngam > 0) {
      badges.push({
        playerName: mostNgam.playerName,
        badge: "Pantun Pahala",
        emoji: "🌙",
      });
    }
  }

  return badges;
}

export function ResultsPanel({
  entries,
  roomMode,
  prompt,
  onNewBattle,
}: ResultsPanelProps) {
  const sorted = [...entries].sort((a, b) => b.voteCount - a.voteCount);
  const isTie =
    sorted.length > 1 && sorted[0].voteCount === sorted[1].voteCount;
  const badges = getBadges(entries, roomMode);

  const shareText = `Pantun Battle${roomMode === "ramadan" ? " Ramadan" : ""}!\n\nPrompt: "${prompt}"\n\n${entries
    .map(
      (e) =>
        `${e.playerName}${e.autoScoreTitle ? ` — ${e.autoScoreTitle}` : ""}${e.autoScoreTotal !== undefined ? ` (Skor: ${e.autoScoreTotal}/55)` : ""}:\n${e.lines.join("\n")}`
    )
    .join("\n\n")}`;

  const copyShare = () => {
    navigator.clipboard.writeText(shareText);
  };

  return (
    <div className="space-y-6">
      {/* Pantun cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((entry, i) => (
          <PantunCard
            key={entry._id}
            playerName={entry.playerName}
            lines={entry.lines}
            voteCount={entry.voteCount}
            highlight={i === 0 && !isTie}
            autoScoreTotal={entry.autoScoreTotal}
            autoScoreBreakdown={entry.autoScoreBreakdown}
            autoScoreTitle={entry.autoScoreTitle}
          />
        ))}
      </div>

      {/* Badges */}
      {badges.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-center text-sm font-medium text-white/60">
            Anugerah Khas
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {badges.map((b, i) => (
              <Badge
                key={i}
                className="bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-400/30 text-amber-200 px-3 py-1"
              >
                {b.emoji} {b.playerName} — {b.badge}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col items-center gap-3">
        <Button
          onClick={copyShare}
          variant="outline"
          className="border-white/20 bg-white/5 text-white hover:bg-white/10"
        >
          Salin & Kongsi
        </Button>
        <Button
          onClick={onNewBattle}
          className="bg-gradient-to-r from-amber-500 to-purple-500 text-white hover:from-amber-600 hover:to-purple-600"
        >
          Battle Baru!
        </Button>
      </div>
    </div>
  );
}
