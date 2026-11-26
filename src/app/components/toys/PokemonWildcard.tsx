"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Sparkles, Volume2 } from "lucide-react";

const TEAM = [
  "umbreon",
  "lucario",
  "infernape",
  "gardevoir",
  "metagross",
  "greninja",
];

interface PokemonStat {
  label: string;
  value: number;
}

interface PokemonSummary {
  id: number;
  name: string;
  sprite: string;
  shinySprite: string;
  types: string[];
  heightM: string;
  weightKg: string;
  stats: PokemonStat[];
  cryUrl?: string;
}

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "ATK",
  defense: "DEF",
  speed: "SPD",
};

export default function PokemonWildcard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const [slot, setSlot] = useState(0);
  const [shiny, setShiny] = useState(false);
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
        const stats: PokemonStat[] = (raw.stats ?? [])
          .filter((s: { stat: { name: string } }) => STAT_LABELS[s.stat.name])
          .map((s: { base_stat: number; stat: { name: string } }) => ({
            label: STAT_LABELS[s.stat.name],
            value: s.base_stat,
          }));

        setData({
          id: raw.id,
          name: raw.name,
          sprite: raw.sprites?.front_default ?? "",
          shinySprite: raw.sprites?.front_shiny ?? raw.sprites?.front_default ?? "",
          types: (raw.types ?? []).map(
            (t: { type: { name: string } }) => t.type.name
          ),
          heightM: ((raw.height ?? 10) / 10).toFixed(1),
          weightKg: ((raw.weight ?? 100) / 10).toFixed(1),
          stats,
          cryUrl: raw.cries?.latest,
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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 3.5,
      ry: (px - 0.5) * 3.5,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const cyclePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlot((s) => (s - 1 + TEAM.length) % TEAM.length);
  };

  const cycleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlot((s) => (s + 1) % TEAM.length);
  };

  const playCry = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!data?.cryUrl) return;
    try {
      const audio = new Audio(data.cryUrl);
      audio.volume = 0.25;
      audio.play().catch(() => {});
    } catch {
      // Ignore audio errors
    }
  };

  const activeSprite = shiny ? data?.shinySprite : data?.sprite;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-2px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.active
          ? "transform 120ms ease-out, box-shadow 200ms ease"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease",
      }}
      className="wood-panel group relative flex flex-col overflow-hidden rounded-[6px] border-2 border-[#4e2017] bg-[#be4d3c] p-4 text-[#fbf6ea] shadow-card hover:shadow-card-hover dark:border-[#3d1710] dark:bg-[#8a3327]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,214,0.14), transparent 62%)`,
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Top Lens & LED Strip */}
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <div className="relative h-7 w-7 rounded-[4px] border-2 border-[#2b1810] bg-[#5bc0de] shadow-inner">
              <span className="absolute top-1 left-1 h-1.5 w-1.5 bg-[#e6f9ff]" />
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-[1px] border border-[#2b1810] bg-[#ff6b5b]" />
              <span className="h-2 w-2 rounded-[1px] border border-[#2b1810] bg-[#ffd966]" />
              <span className="h-2 w-2 rounded-[1px] border border-[#2b1810] bg-[#6fcf97]" />
            </div>
          </div>

          <span className="font-pixel text-xs font-bold tracking-wide text-[#fbeee0]">
            Pokédex
          </span>
        </div>

        {/* Backlit Pixel LCD Screen */}
        <div className="flex flex-1 flex-col justify-between gap-3 rounded-[4px] border-2 border-[#3b2518] bg-[#d4e0be] p-3 text-[#1d2b1d] shadow-[inset_0_2px_0_rgba(30,45,28,0.18)] dark:bg-[#1b2b20] dark:text-[#dcebd6]">
          <div className="flex items-start justify-between gap-2 border-b border-current/20 pb-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-[11px] opacity-75">
                  {data ? `#${String(data.id).padStart(3, "0")}` : "..."}
                </span>
                <h3 className="font-pixel text-base font-bold capitalize leading-none">
                  {data?.name ?? name}
                </h3>
              </div>
              {data && (
                <p className="mt-1 font-mono text-[10px] opacity-75">
                  {data.heightM}m · {data.weightKg}kg
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-1">
              {(data?.types ?? []).map((type) => (
                <span
                  key={type}
                  className="rounded-[2px] border border-current/30 bg-black/5 px-1.5 py-0.5 font-pixel text-[10px] font-semibold capitalize dark:bg-white/10"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>

          <div className="my-auto grid grid-cols-12 items-center gap-2.5">
            <div className="col-span-5 flex flex-col items-center justify-center rounded-[3px] border border-current/15 bg-black/5 py-2 dark:bg-black/20">
              {loading || !activeSprite ? (
                <div className="h-16 w-16 animate-pulse rounded-[3px] bg-current/15" />
              ) : (
                <Image
                  src={activeSprite}
                  alt={data?.name ?? name}
                  width={76}
                  height={76}
                  style={{
                    imageRendering: "pixelated",
                    width: "76px",
                    height: "76px",
                  }}
                  className="transition-transform duration-200 group-hover:scale-105"
                />
              )}
            </div>

            <div className="col-span-7 space-y-1.5">
              {(data?.stats ?? []).map((stat) => (
                <div key={stat.label} className="flex items-center gap-1.5 font-mono text-[10px]">
                  <span className="w-7 font-bold opacity-80">{stat.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-[2px] border border-current/25 bg-black/10 dark:bg-black/30">
                    <div
                      className="h-full bg-[#2f6b47] dark:bg-[#74c28e]"
                      style={{ width: `${Math.min(100, Math.round((stat.value / 140) * 100))}%` }}
                    />
                  </div>
                  <span className="w-6 text-right opacity-80">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Hardware Controls */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="Team slots">
            {TEAM.map((member, idx) => (
              <button
                key={member}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlot(idx);
                }}
                aria-label={`Select slot ${idx + 1}: ${member}`}
                className={`h-2.5 w-2.5 rounded-[2px] border border-[#2b1810] transition-colors ${
                  slot === idx
                    ? "bg-[#ffd966]"
                    : "bg-[#6b261d] hover:bg-[#9c3b2e]"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShiny((v) => !v);
              }}
              aria-label="Toggle shiny sprite"
              aria-pressed={shiny}
              title="Shiny"
              className={`flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-[#3b1c14] transition-colors ${
                shiny
                  ? "bg-[#ffd966] text-[#24180f]"
                  : "bg-[#4a261c] text-[#fbeee0] hover:bg-[#5e3125]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={playCry}
              disabled={!data?.cryUrl}
              aria-label="Play Pokemon cry"
              title="Play cry"
              className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-[#3b1c14] bg-[#4a261c] text-[#fbeee0] transition-colors hover:bg-[#5e3125] disabled:opacity-40"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={cyclePrev}
              aria-label="Previous companion"
              className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-[#3b1c14] bg-[#2f2b28] text-[#fbeee0] transition-colors hover:bg-[#423d39]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={cycleNext}
              aria-label="Next companion"
              className="flex h-7 w-7 items-center justify-center rounded-[3px] border-2 border-[#3b1c14] bg-[#2f2b28] text-[#fbeee0] transition-colors hover:bg-[#423d39]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
