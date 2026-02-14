"use client";

interface ModeToggleProps {
  mode: "ramadan" | "normal";
  onToggle: (mode: "ramadan" | "normal") => void;
}

export function ModeToggle({ mode, onToggle }: ModeToggleProps) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-white/10 p-1">
      <button
        onClick={() => onToggle("ramadan")}
        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
          mode === "ramadan"
            ? "bg-amber-500 text-white shadow-lg"
            : "text-amber-200/70 hover:text-amber-200"
        }`}
      >
        Ramadan
      </button>
      <button
        onClick={() => onToggle("normal")}
        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
          mode === "normal"
            ? "bg-purple-500 text-white shadow-lg"
            : "text-purple-200/70 hover:text-purple-200"
        }`}
      >
        Normal
      </button>
    </div>
  );
}
