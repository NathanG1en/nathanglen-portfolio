"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import FieldCard from "../FieldCard";

type SportMode = "pickleball" | "basketball";

interface ShotMarker {
  id: number;
  x: number;
  y: number;
}

export default function CourtCard() {
  const [sport, setSport] = useState<SportMode>("pickleball");
  const [shots, setShots] = useState<ShotMarker[]>([]);

  const handleCourtClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 240;
    const y = ((e.clientY - rect.top) / rect.height) * 130;
    setShots((prev) => [...prev.slice(-11), { id: Date.now(), x, y }]);
  };

  const switchSport = (next: SportMode) => {
    setSport(next);
    setShots([]);
  };

  return (
    <FieldCard>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-desk-ink">
            Pickleball &amp; Basketball
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Tap the court to chart shots.
          </p>
        </div>

        <div className="flex rounded-xl border border-desk-border bg-desk-muted p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => switchSport("pickleball")}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
              sport === "pickleball"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Pickleball
          </button>
          <button
            type="button"
            onClick={() => switchSport("basketball")}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
              sport === "basketball"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Hoops
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-desk-border bg-desk-muted p-2.5">
        <svg
          viewBox="0 0 240 130"
          onClick={handleCourtClick}
          role="img"
          aria-label={`Interactive ${sport} court — click to place markers`}
          className="h-32 w-full cursor-crosshair select-none rounded-lg"
        >
          {sport === "pickleball" ? (
            <g strokeWidth="1.5" fill="none">
              <rect
                x="14"
                y="12"
                width="212"
                height="106"
                rx="3"
                className="fill-forest-soft/60 stroke-forest/70"
              />
              <rect
                x="88"
                y="12"
                width="64"
                height="106"
                className="fill-clay-soft/50 stroke-forest/55"
              />
              <line
                x1="120"
                y1="8"
                x2="120"
                y2="122"
                strokeDasharray="3 3"
                className="stroke-desk-ink"
              />
              <line x1="14" y1="65" x2="88" y2="65" className="stroke-forest/50" />
              <line x1="152" y1="65" x2="226" y2="65" className="stroke-forest/50" />
            </g>
          ) : (
            <g strokeWidth="1.5" fill="none">
              <rect
                x="14"
                y="10"
                width="212"
                height="110"
                rx="3"
                className="fill-clay-soft/45 stroke-clay/70"
              />
              <path
                d="M 32 10 L 32 34 A 88 84 0 0 0 208 34 L 208 10"
                className="stroke-clay/70"
              />
              <rect
                x="90"
                y="10"
                width="60"
                height="62"
                className="fill-forest-soft/50 stroke-clay/65"
              />
              <circle cx="120" cy="72" r="22" className="stroke-clay/65" />
              <line x1="106" y1="18" x2="134" y2="18" className="stroke-desk-ink" />
              <circle cx="120" cy="24" r="4.5" className="stroke-clay" />
            </g>
          )}

          {shots.map((shot, i) => (
            <g key={shot.id}>
              <circle
                cx={shot.x}
                cy={shot.y}
                r="5"
                className="fill-accent/25 stroke-accent"
                strokeWidth="1.5"
              />
              <circle cx={shot.x} cy={shot.y} r="2" className="fill-accent" />
              <text
                x={shot.x + 7}
                y={shot.y + 3}
                className="fill-desk-ink-muted font-mono text-[8px]"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </svg>

        <div className="mt-2 flex items-center justify-between text-[11px] text-desk-ink-muted">
          <span className="font-mono">{shots.length} placed</span>
          {shots.length > 0 && (
            <button
              type="button"
              onClick={() => setShots([])}
              aria-label="Clear court markers"
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-desk-ink hover:bg-desk-surface"
            >
              <RotateCcw className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>
    </FieldCard>
  );
}
