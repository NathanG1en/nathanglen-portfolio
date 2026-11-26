"use client";

import { useState } from "react";
import FieldCard from "../FieldCard";

type PaceMode = "walk" | "run";

function formatDuration(minutes: number) {
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins.toString().padStart(2, "0")}m`;
}

export default function MilesCard() {
  const [mode, setMode] = useState<PaceMode>("run");
  const [miles, setMiles] = useState(3.5);

  const paceMinPerMile = mode === "run" ? 9.0 : 17.5;
  const totalMinutes = miles * paceMinPerMile;

  return (
    <FieldCard>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Running &amp; Walking
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Outdoors to clear my head.
          </p>
        </div>

        <div className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-xs">
          <button
            type="button"
            onClick={() => setMode("run")}
            className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
              mode === "run"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Run
          </button>
          <button
            type="button"
            onClick={() => setMode("walk")}
            className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
              mode === "walk"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Walk
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between rounded-[4px] border-2 border-desk-border bg-desk-muted p-3.5">
        {/* Stepped pixel-art trail elevation profile */}
        <svg
          viewBox="0 0 220 52"
          shapeRendering="crispEdges"
          className="h-12 w-full"
          aria-hidden="true"
        >
          <polyline
            points={
              mode === "run"
                ? "4,40 28,40 28,32 52,32 52,20 76,20 76,26 108,26 108,32 136,32 136,16 168,16 168,22 196,22 196,14 216,14"
                : "4,36 40,36 40,30 84,30 84,26 132,26 132,30 176,30 176,22 216,22"
            }
            fill="none"
            className="stroke-accent"
            strokeWidth="3"
          />
          <rect
            x="2"
            y={mode === "run" ? 37 : 33}
            width="6"
            height="6"
            className="fill-accent"
          />
          <rect
            x="212"
            y={mode === "run" ? 11 : 19}
            width="6"
            height="6"
            className="fill-accent"
          />
        </svg>

        <div className="mt-3">
          <div className="mb-1.5 flex items-baseline justify-between font-mono text-xs">
            <span className="font-semibold text-desk-ink">{miles.toFixed(1)} mi</span>
            <span className="text-desk-ink-muted">
              ~{formatDuration(totalMinutes)} ({paceMinPerMile.toFixed(1)} min/mi)
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            value={miles}
            onChange={(e) => setMiles(parseFloat(e.target.value))}
            aria-label="Distance in miles"
            className="h-2 w-full cursor-pointer accent-accent"
          />
        </div>
      </div>
    </FieldCard>
  );
}
