"use client";

import { useEffect, useRef, useState } from "react";

interface ScoreRevealProps {
  total: number;
  breakdown: { structure: number; rhyme: number; keywords: number };
  title: string;
  maxScore?: number;
}

function getTierColor(total: number): string {
  if (total <= 10) return "#ef4444"; // red
  if (total <= 20) return "#f97316"; // orange
  if (total <= 30) return "#eab308"; // yellow
  if (total <= 40) return "#22c55e"; // green
  return "#eab308"; // gold
}

function getStarCount(total: number): number {
  if (total <= 10) return 1;
  if (total <= 20) return 2;
  if (total <= 30) return 3;
  if (total <= 40) return 4;
  return 5;
}

export function ScoreReveal({
  total,
  breakdown,
  title,
  maxScore = 55,
}: ScoreRevealProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const [showTitle, setShowTitle] = useState(false);
  const [starsVisible, setStarsVisible] = useState(0);
  const [ringProgress, setRingProgress] = useState(0);
  const hasAnimated = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const tierColor = getTierColor(total);
  const starCount = getStarCount(total);

  useEffect(() => {
    if (hasAnimated.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startAnimation() {
    // Animate ring and count-up over ~1.2s
    const duration = 1200;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

      setDisplayScore(Math.round(eased * total));
      setRingProgress(eased * (total / maxScore));

      if (step >= steps) {
        clearInterval(timer);
        setDisplayScore(total);
        setRingProgress(total / maxScore);

        // Show title after count finishes
        setTimeout(() => setShowTitle(true), 200);

        // Stagger star pop-in
        for (let i = 0; i < starCount; i++) {
          setTimeout(() => setStarsVisible((v) => v + 1), 400 + i * 150);
        }
      }
    }, interval);
  }

  // SVG ring dimensions
  const size = 100;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ringProgress);

  const breakdownItems = [
    { label: "Struktur", value: breakdown.structure, max: 25 },
    { label: "Rima", value: breakdown.rhyme, max: 20 },
    { label: "Kata Kunci", value: breakdown.keywords, max: 10 },
  ];

  return (
    <div ref={containerRef} className="flex flex-col items-center gap-3 py-3">
      {/* Score Ring */}
      <div className="relative">
        <svg width={size} height={size} className="score-ring -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tierColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.05s linear" }}
          />
        </svg>
        {/* Score number in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-2xl font-bold"
            style={{ color: tierColor }}
          >
            {displayScore}
          </span>
          <span className="text-[10px] text-white/50">/{maxScore}</span>
        </div>
      </div>

      {/* Stars */}
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`text-lg transition-all duration-300 ${
              i < starsVisible
                ? "scale-100 opacity-100 star-pop"
                : "scale-0 opacity-0"
            }`}
            style={{
              color: i < starCount ? "#eab308" : "rgba(255,255,255,0.2)",
              display: "inline-block",
            }}
          >
            ★
          </span>
        ))}
      </div>

      {/* Title */}
      <div
        className={`text-sm font-semibold transition-all duration-500 ${
          showTitle
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        }`}
        style={{ color: tierColor }}
      >
        {title}
      </div>

      {/* Breakdown bars */}
      <div className="w-full max-w-[200px] space-y-1.5">
        {breakdownItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-[10px]">
            <span className="w-16 text-right text-white/50">{item.label}</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${(item.value / item.max) * 100}%`,
                  backgroundColor: tierColor,
                }}
              />
            </div>
            <span className="w-8 text-white/40">
              {item.value}/{item.max}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
