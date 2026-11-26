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
          <h3 className="text-lg font-semibold tracking-tight text-desk-ink">
            Running &amp; Walking
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Outdoors to clear my head.
          </p>
        </div>

        <div className="flex rounded-xl border border-desk-border bg-desk-muted p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMode("run")}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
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
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
              mode === "walk"
                ? "bg-desk-surface text-desk-ink shadow-sm"
                : "text-desk-ink-muted hover:text-desk-ink"
            }`}
          >
            Walk
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between rounded-xl border border-desk-border bg-desk-muted p-3.5">
        <svg viewBox="0 0 220 52" className="h-12 w-full" aria-hidden="true">
          <path
            d={
              mode === "run"
                ? "M 4 40 C 38 36, 52 14, 88 22 C 122 30, 148 10, 182 18 C 198 22, 208 16, 216 14"
                : "M 4 36 C 42 32, 74 28, 110 26 C 145 24, 178 28, 216 22"
            }
            fill="none"
            className="stroke-accent"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="4" cy={mode === "run" ? 40 : 36} r="3" className="fill-accent" />
          <circle cx="216" cy={mode === "run" ? 14 : 22} r="3" className="fill-accent" />
        </svg>

        <div className="mt-3">
          <div className="mb-1.5 flex items-baseline justify-between font-mono text-xs">
            <span className="font-medium text-desk-ink">{miles.toFixed(1)} mi</span>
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
            className="h-1.5 w-full cursor-pointer accent-accent"
          />
        </div>
      </div>
    </FieldCard>
  );
}
