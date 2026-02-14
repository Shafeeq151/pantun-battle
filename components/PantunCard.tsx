"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreReveal } from "./ScoreReveal";

interface PantunCardProps {
  playerName: string;
  lines: string[];
  voteCount?: number;
  highlight?: boolean;
  autoScoreTotal?: number;
  autoScoreBreakdown?: { structure: number; rhyme: number; keywords: number };
  autoScoreTitle?: string;
}

export function PantunCard({
  playerName,
  lines,
  voteCount,
  highlight,
  autoScoreTotal,
  autoScoreBreakdown,
  autoScoreTitle,
}: PantunCardProps) {
  return (
    <Card
      className={`border transition-all ${
        highlight
          ? "border-amber-400/50 bg-amber-500/10 shadow-lg shadow-amber-500/20"
          : "border-white/10 bg-white/5"
      }`}
    >
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-sm font-semibold text-amber-300">
          <span>
            {playerName}
            {voteCount !== undefined && (
              <span className="ml-2 text-xs text-amber-200/60">
                {voteCount} undi
              </span>
            )}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {lines.map((line, i) => (
            <p
              key={i}
              className={`text-sm leading-relaxed ${
                i < 2 ? "italic text-white/70" : "font-medium text-white"
              }`}
            >
              {line}
            </p>
          ))}
        </div>
        {autoScoreTotal !== undefined && autoScoreBreakdown && (
          <ScoreReveal
            total={autoScoreTotal}
            breakdown={autoScoreBreakdown}
            title={autoScoreTitle ?? ""}
          />
        )}
      </CardContent>
    </Card>
  );
}
