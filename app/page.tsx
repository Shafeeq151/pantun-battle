"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ModeToggle } from "@/components/ModeToggle";
import { getPlayerId, getPlayerName, setPlayerName } from "@/lib/player";
import { toast } from "sonner";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"ramadan" | "normal">("ramadan");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);

  const createRoom = useMutation(api.rooms.createRoom);

  useEffect(() => {
    const saved = getPlayerName();
    if (saved) setName(saved);
    // Prefetch room page so navigation is instant
    router.prefetch("/room/placeholder");
  }, [router]);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Masukkan nama anda dulu!");
      return;
    }
    setLoading(true);
    try {
      setPlayerName(name.trim());
      const result = await createRoom({
        mode,
        hostId: getPlayerId(),
        hostName: name.trim(),
      });
      router.push(`/room/${result.code}`);
    } catch (e) {
      toast.error("Gagal buat bilik. Cuba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = () => {
    if (!name.trim()) {
      toast.error("Masukkan nama anda dulu!");
      return;
    }
    if (!joinCode.trim()) {
      toast.error("Masukkan kod bilik!");
      return;
    }
    setPlayerName(name.trim());
    router.push(`/room/${joinCode.trim().toUpperCase()}`);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#0f0a1e] via-[#1a1035] to-[#0f0a1e] px-4 py-8">
      {/* Decorative crescent */}
      <div className="mb-6 text-6xl">🌙</div>

      <h1 className="mb-2 bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-center text-4xl font-extrabold text-transparent">
        Pantun Battle
      </h1>
      <p className="mb-8 text-center text-sm text-amber-200/60">
        {mode === "ramadan"
          ? "Edisi Ramadan — Lawan pantun secara real-time!"
          : "Lawan pantun secara real-time!"}
      </p>

      {/* Mode toggle */}
      <div className="mb-6">
        <ModeToggle mode={mode} onToggle={setMode} />
      </div>

      <Card className="w-full max-w-sm border-white/10 bg-white/5 backdrop-blur">
        <CardContent className="space-y-4 pt-6">
          {/* Player name */}
          <div>
            <label className="mb-1 block text-xs font-medium text-amber-300/80">
              Nama Anda
            </label>
            <Input
              placeholder="Masukkan nama..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-white/20 bg-white/5 text-white placeholder:text-white/30"
            />
          </div>

          {/* Create room */}
          <Button
            onClick={handleCreate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700"
          >
            {loading ? "Mencipta..." : "Cipta Bilik"}
          </Button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-white/30">atau</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Join room */}
          <div className="flex gap-2">
            <Input
              placeholder="Kod bilik (cth: AB12)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              maxLength={4}
              className="border-white/20 bg-white/5 text-white uppercase placeholder:text-white/30 placeholder:normal-case"
            />
            <Button
              onClick={handleJoin}
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              Masuk
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-white/20">
        Pantun Battle — Hackathon 2026
      </p>
    </div>
  );
}
