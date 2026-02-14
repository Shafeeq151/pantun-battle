"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface PantunFormProps {
  onSubmit: (lines: string[]) => void;
  disabled?: boolean;
}

const LINE_LABELS = [
  "Baris 1 (pembayang awal)",
  "Baris 2 (pembayang akhir)",
  "Baris 3 (maksud awal)",
  "Baris 4 (maksud akhir)",
];

export function PantunForm({ onSubmit, disabled }: PantunFormProps) {
  const [lines, setLines] = useState(["", "", "", ""]);

  const updateLine = (index: number, value: string) => {
    const newLines = [...lines];
    newLines[index] = value;
    setLines(newLines);
  };

  const handleSubmit = () => {
    if (lines.every((l) => l.trim().length > 0)) {
      onSubmit(lines.map((l) => l.trim()));
    }
  };

  const allFilled = lines.every((l) => l.trim().length > 0);

  return (
    <div className="space-y-3">
      {lines.map((line, i) => (
        <div key={i}>
          <label className="mb-1 block text-xs font-medium text-amber-300/80">
            {LINE_LABELS[i]}
          </label>
          <Textarea
            placeholder={`Tulis baris ${i + 1}...`}
            value={line}
            onChange={(e) => updateLine(i, e.target.value)}
            disabled={disabled}
            className="min-h-[44px] resize-none border-white/20 bg-white/5 text-white placeholder:text-white/30 focus:border-amber-400/50"
            rows={1}
          />
        </div>
      ))}
      <Button
        onClick={handleSubmit}
        disabled={disabled || !allFilled}
        className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 disabled:opacity-50"
      >
        Hantar Pantun
      </Button>
    </div>
  );
}
