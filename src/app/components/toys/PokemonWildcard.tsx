"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { RefreshCw } from "lucide-react";
import FieldCard from "../FieldCard";

const TEAM = [
  "umbreon",
  "lucario",
  "infernape",
  "gardevoir",
  "metagross",
  "greninja",
];

interface PokemonSummary {
  id: number;
  name: string;
  sprite: string;
  types: string[];
}

export default function PokemonWildcard() {
  const [slot, setSlot] = useState(0);
  const [data, setData] = useState<PokemonSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const name = TEAM[slot];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
      .then((res) => res.json())
      .then((raw) => {
        if (cancelled) return;
        setData({
          id: raw.id,
          name: raw.name,
          sprite: raw.sprites?.front_default ?? "",
          types: (raw.types ?? []).map(
            (t: { type: { name: string } }) => t.type.name
          ),
        });
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  const cycleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlot((s) => (s + 1) % TEAM.length);
  };

  return (
    <FieldCard>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink capitalize">
            {data?.name ?? name}
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            Team slot {slot + 1} of {TEAM.length}.
          </p>
        </div>

        <button
          type="button"
          onClick={cycleNext}
          aria-label="Next companion"
          className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-desk-muted px-2.5 py-1 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
        >
          <RefreshCw className="h-3 w-3" />
          Cycle
        </button>
      </div>

      <div className="mt-4 flex flex-1 items-center justify-between rounded-[4px] border-2 border-desk-border bg-forest-soft/75 px-4 py-3">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-xs text-desk-ink-muted">
            {data ? `#${String(data.id).padStart(3, "0")}` : "..."}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(data?.types ?? []).map((type) => (
              <span
                key={type}
                className="rounded-[3px] border border-desk-border bg-desk-surface px-2 py-0.5 font-pixel text-[11px] font-medium capitalize text-desk-ink"
              >
                {type}
              </span>
            ))}
          </div>
        </div>

        <div className="flex h-24 w-24 items-center justify-center">
          {loading || !data?.sprite ? (
            <div className="h-10 w-10 animate-pulse rounded-[4px] bg-desk-border opacity-40" />
          ) : (
            <Image
              src={data.sprite}
              alt={data.name}
              width={88}
              height={88}
              style={{ imageRendering: "pixelated", width: "88px", height: "88px" }}
              className="transition-transform duration-300 group-hover:scale-110"
            />
          )}
        </div>
      </div>
    </FieldCard>
  );
}
