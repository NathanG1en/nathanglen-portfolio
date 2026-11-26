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
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 120) * 2;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 65) * 2;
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
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Pickleball &amp; Basketball
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Tap the court to chart shots.
          </p>
        </div>

        <div className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-xs">
          <button
            type="button"
            onClick={() => switchSport("pickleball")}
            className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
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
            className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
              sport === "basketball"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Hoops
          </button>
        </div>
      </div>

      {/* Wooden clipboard frame around pixel-crisp court */}
      <div className="mt-4 rounded-[4px] border-2 border-desk-border bg-wood p-2 shadow-inner">
        <svg
          viewBox="0 0 240 130"
          shapeRendering="crispEdges"
          onClick={handleCourtClick}
          role="img"
          aria-label={`Interactive ${sport} court — click to place markers`}
          className="h-32 w-full cursor-crosshair select-none rounded-[2px] border border-desk-border-strong bg-desk-muted"
        >
          {sport === "pickleball" ? (
            <g strokeWidth="2" fill="none">
              <rect x="0" y="0" width="240" height="130" fill="#4f7c46" />
              <rect x="16" y="14" width="208" height="102" fill="#3b6e52" stroke="#f5ebd5" />
              <rect x="88" y="14" width="64" height="102" fill="#9a563b" stroke="#f5ebd5" />
              <line x1="120" y1="8" x2="120" y2="122" strokeDasharray="4 4" stroke="#fbf8ee" />
              <line x1="16" y1="65" x2="88" y2="65" stroke="#f5ebd5" />
              <line x1="152" y1="65" x2="224" y2="65" stroke="#f5ebd5" />
            </g>
          ) : (
            <g strokeWidth="2" fill="none">
              <rect x="0" y="0" width="240" height="130" fill="#b47b47" />
              <rect x="14" y="10" width="212" height="110" fill="#c78d54" stroke="#f5ebd5" />
              <path
                d="M 32 10 L 32 34 L 46 66 L 78 90 L 120 98 L 162 90 L 194 66 L 208 34 L 208 10"
                stroke="#f5ebd5"
              />
              <rect x="90" y="10" width="60" height="62" fill="#2f6b47" stroke="#f5ebd5" />
              <rect x="100" y="54" width="40" height="36" stroke="#f5ebd5" />
              <line x1="106" y1="18" x2="134" y2="18" stroke="#24180f" strokeWidth="3" />
              <rect x="116" y="21" width="8" height="8" stroke="#b85639" fill="none" />
            </g>
          )}

          {shots.map((shot, i) => (
            <g key={shot.id}>
              <rect
                x={shot.x - 4}
                y={shot.y - 4}
                width="8"
                height="8"
                fill="#ffd966"
                stroke="#24180f"
                strokeWidth="1.5"
              />
              <text
                x={shot.x + 7}
                y={shot.y + 3}
                fill="#fbf8ee"
                className="font-mono text-[8px] font-bold"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </svg>

        <div className="mt-2 flex items-center justify-between text-[11px] text-[#f5ebd5]">
          <span className="font-mono">{shots.length} placed</span>
          {shots.length > 0 && (
            <button
              type="button"
              onClick={() => setShots([])}
              aria-label="Clear court markers"
              className="inline-flex items-center gap-1 rounded-[3px] bg-wood-dark px-2 py-0.5 text-[#f5ebd5] hover:opacity-90"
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
