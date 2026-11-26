"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Compass, Footprints, Pause, Play, Ship, X } from "lucide-react";
import RiverCanvas from "@/app/components/river/RiverCanvas";
import StopObject3D from "@/app/components/river/StopObject3D";
import { useTheme } from "@/app/components/ThemeProvider";
import { RIVER_STOPS, type RiverStop } from "@/data/riverStops";

export default function RiverExperience() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [progress, setProgress] = useState(0.08);
  const [targetProgress, setTargetProgress] = useState<number | null>(0.08);
  const [isFloating, setIsFloating] = useState(false);
  const [onFoot, setOnFoot] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedStopId, setSelectedStopId] = useState<string>(RIVER_STOPS[0].id);

  const touchStartYRef = useRef<number | null>(null);

  const nearestStop = useMemo(() => {
    let best = RIVER_STOPS[0];
    let bestDist = Infinity;
    for (const stop of RIVER_STOPS) {
      const d = Math.abs(stop.t - progress);
      if (d < bestDist) {
        bestDist = d;
        best = stop;
      }
    }
    return best;
  }, [progress]);

  const activeStop = useMemo(() => {
    return RIVER_STOPS.find((s) => s.id === selectedStopId) ?? nearestStop;
  }, [selectedStopId, nearestStop]);

  useEffect(() => {
    if (!onFoot && Math.abs(nearestStop.t - progress) < 0.055) {
      setSelectedStopId(nearestStop.id);
    }
  }, [nearestStop, progress, onFoot]);

  const handleProgressUpdate = useCallback((p: number) => {
    setProgress(p);
  }, []);

  const handleEnterDeck = useCallback(() => {
    router.push("/deck");
  }, [router]);

  const handleWalkerStopNear = useCallback((stop: RiverStop) => {
    setSelectedStopId(stop.id);
    setDrawerOpen(true);
  }, []);

  const navigateToStop = (stop: RiverStop) => {
    setOnFoot(false);
    setIsFloating(false);
    setTargetProgress(stop.t);
    setSelectedStopId(stop.id);
    setDrawerOpen(true);
  };

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (onFoot) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-river-drawer]")) return;

      e.preventDefault();
      setTargetProgress(null);
      setIsFloating(false);
      setProgress((p) =>
        Math.max(0, Math.min(1, p + e.deltaY * 0.00028))
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "e") {
        setIsFloating(false);
        setTargetProgress(null);
        setOnFoot((v) => !v);
        return;
      }

      if (onFoot) return;
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
        setTargetProgress(null);
        setProgress((p) => Math.min(1, p + 0.03));
      } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
        setTargetProgress(null);
        setProgress((p) => Math.max(0, p - 0.03));
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onFoot]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (onFoot) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-river-drawer]")) return;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (onFoot || touchStartYRef.current === null) return;
    const dy = touchStartYRef.current - e.touches[0].clientY;
    touchStartYRef.current = e.touches[0].clientY;
    setTargetProgress(null);
    setIsFloating(false);
    setProgress((p) => Math.max(0, Math.min(1, p + dy * 0.0009)));
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
  };

  return (
    <main
      className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-desk-bg"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <RiverCanvas
        isDark={isDark}
        progress={progress}
        targetProgress={targetProgress}
        isFloating={isFloating}
        onFoot={onFoot}
        activeStopId={activeStop.id}
        onProgressChange={handleProgressUpdate}
        onStopSelect={navigateToStop}
        onWalkerStopNear={handleWalkerStopNear}
        onExitBoat={() => {
          setIsFloating(false);
          setOnFoot(true);
        }}
        onBoardBoat={() => setOnFoot(false)}
        onEnterDeck={handleEnterDeck}
      />

      {/* Top-Left Boat & Walk Controls */}
      <div className="pointer-events-none fixed top-20 left-4 z-20 flex flex-wrap items-center gap-2 sm:left-6">
        {!onFoot ? (
          <>
            <button
              type="button"
              onClick={() => {
                setTargetProgress(null);
                setIsFloating((f) => !f);
              }}
              className="wood-button pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-surface/95 px-3.5 py-1.5 font-pixel text-xs font-semibold text-desk-ink backdrop-blur-sm transition-colors hover:border-desk-border-strong"
            >
              {isFloating ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-accent" />
                  Drifting
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-accent" />
                  Float
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsFloating(false);
                setTargetProgress(null);
                setOnFoot(true);
              }}
              className="wood-button pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-surface/95 px-3.5 py-1.5 font-pixel text-xs font-semibold text-desk-ink backdrop-blur-sm transition-colors hover:border-desk-border-strong"
            >
              <Footprints className="h-3.5 w-3.5 text-accent" />
              Step out (E)
            </button>
          </>
        ) : (
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnFoot(false)}
              className="wood-button inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-surface/95 px-3.5 py-1.5 font-pixel text-xs font-semibold text-desk-ink backdrop-blur-sm transition-colors hover:border-desk-border-strong"
            >
              <Ship className="h-3.5 w-3.5 text-river" />
              Board boat (E)
            </button>
            <span className="rounded-[4px] border-2 border-desk-border bg-desk-surface/90 px-3 py-1.5 text-xs text-desk-ink-muted shadow-card backdrop-blur-sm">
              WASD / Arrows or click bank to walk · walk onto the Deck pier
            </span>
          </div>
        )}

        <Link
          href="/deck"
          className="wood-button pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-accent px-3.5 py-1.5 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
        >
          Go to Deck
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        {!drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="wood-button pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-surface/95 px-3.5 py-1.5 font-pixel text-xs font-semibold text-desk-ink backdrop-blur-sm hover:border-desk-border-strong"
          >
            <Compass className="h-3.5 w-3.5 text-accent" />
            {activeStop.label}
          </button>
        )}
      </div>

      {/* Non-Blocking Interactive 3D Stop Stage */}
      {drawerOpen && (
        <aside
          data-river-drawer
          aria-label={activeStop.title}
          className="wood-panel fixed right-4 bottom-20 left-4 z-20 max-h-[66vh] overflow-y-auto rounded-[6px] border-2 border-desk-border bg-desk-surface/95 p-5 shadow-card-hover backdrop-blur-md sm:top-20 sm:right-6 sm:bottom-auto sm:left-auto sm:w-80 md:w-96"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
                {activeStop.title}
              </h1>
              <p className="text-xs text-desk-ink-muted">{activeStop.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Hide stop details"
              className="wood-button flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border-2 border-desk-border bg-desk-muted text-desk-ink-muted transition-colors hover:text-desk-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4">
            <StopObject3D kind={activeStop.objectKind} isDark={isDark} />
            <p className="mt-1.5 text-[11px] text-desk-ink-muted">
              {activeStop.objectHint}
            </p>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-desk-ink-muted">
            {activeStop.body}
          </p>

          <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-desk-border pt-3">
            <Link
              href="/deck"
              className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-accent px-3 py-1.5 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              Open on Deck
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            {activeStop.links?.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )
            )}
          </div>
        </aside>
      )}

      {/* Bottom Waypoint Strip */}
      <nav
        aria-label="River stops"
        className="wood-panel fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-[6px] border-2 border-desk-border bg-desk-surface/95 px-2 py-1.5 shadow-card backdrop-blur-md"
      >
        {RIVER_STOPS.map((stop) => {
          const active = activeStop.id === stop.id;
          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => navigateToStop(stop)}
              title={stop.label}
              aria-current={active ? "step" : undefined}
              className={`min-h-[32px] rounded-[4px] px-2.5 py-1 font-pixel text-xs transition-colors ${
                active
                  ? "border border-desk-border bg-accent font-semibold text-accent-ink"
                  : "text-desk-ink-muted hover:bg-desk-muted hover:text-desk-ink"
              }`}
            >
              <span className="font-mono">{stop.index}</span>
              <span className="ml-1.5 hidden md:inline">{stop.label}</span>
            </button>
          );
        })}
      </nav>
    </main>
  );
}
