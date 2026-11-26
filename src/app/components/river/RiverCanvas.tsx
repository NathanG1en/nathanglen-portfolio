"use client";

import { useEffect, useRef } from "react";
import { RIVER_STOPS, type RiverStop } from "@/data/riverStops";
import {
  DAY_PALETTE,
  NIGHT_PALETTE,
  drawDeckBoardwalk,
  drawDockAndLantern,
  drawPixelTree,
  drawPixelWalker,
  drawStoneBridge,
  drawWoodenBoat,
  drawWoodenBridge,
  pxCircle,
  pxRect,
} from "./pixelSprites";

interface RiverCanvasProps {
  isDark: boolean;
  progress: number; // 0..1
  targetProgress: number | null;
  isFloating: boolean;
  onFoot: boolean;
  activeStopId: string | null;
  onProgressChange: (p: number) => void;
  onStopSelect: (stop: RiverStop) => void;
  onWalkerStopNear: (stop: RiverStop) => void;
  onExitBoat: () => void;
  onBoardBoat: () => void;
  onEnterDeck: () => void;
}

interface Ripple {
  active: boolean;
  wx: number;
  wy: number;
  radius: number;
  alpha: number;
}

interface FloatingProp {
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  kind: "lily" | "leaf";
}

interface WakeDot {
  active: boolean;
  wx: number;
  wy: number;
  life: number;
}

const PIXEL_SCALE = 3;
const WORLD_LENGTH = 2600;
const MAX_RIPPLES = 12;
const MAX_WAKE = 48;

const BRIDGES: { t: number; kind: "wood" | "stone" }[] = [
  { t: 0.17, kind: "wood" },
  { t: 0.34, kind: "wood" },
  { t: 0.52, kind: "stone" },
  { t: 0.7, kind: "wood" },
  { t: 0.85, kind: "wood" },
  { t: 0.97, kind: "stone" },
];

export function riverCenterX(wy: number, viewW: number): number {
  const amp = Math.min(viewW * 0.2, 72);
  return (
    viewW * 0.5 +
    Math.sin(wy * 0.0042) * amp +
    Math.cos(wy * 0.0019) * (amp * 0.35)
  );
}

export function riverHalfWidth(wy: number): number {
  return 34 + Math.sin(wy * 0.0055 + 1.1) * 7;
}

function isOnBridge(wy: number): boolean {
  for (const b of BRIDGES) {
    const bWy = 60 + b.t * (WORLD_LENGTH - 140);
    if (Math.abs(wy - bWy) <= 10) return true;
  }
  return false;
}

export default function RiverCanvas({
  isDark,
  progress,
  targetProgress,
  isFloating,
  onFoot,
  activeStopId,
  onProgressChange,
  onStopSelect,
  onWalkerStopNear,
  onBoardBoat,
  onEnterDeck,
}: RiverCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());

  const stateRef = useRef({
    progress,
    velocity: 0,
    targetProgress,
    isFloating,
    isDark,
    onFoot,
    activeStopId,
    bobOffset: 0,
    bobVel: 0,
    boatAngle: 0,
    time: 0,
    walkerWx: 0,
    walkerWy: 0,
    walkTarget: null as { wx: number; wy: number } | null,
    stepPhase: 0,
    isWalking: false,
    enteredDeck: false,
    lastNearStopId: null as string | null,
  });

  stateRef.current.targetProgress = targetProgress;
  stateRef.current.isFloating = isFloating;
  stateRef.current.isDark = isDark;
  stateRef.current.activeStopId = activeStopId;

  useEffect(() => {
    const prev = stateRef.current.onFoot;
    stateRef.current.onFoot = onFoot;
    stateRef.current.enteredDeck = false;
    stateRef.current.walkTarget = null;
    stateRef.current.lastNearStopId = null;

    if (onFoot && !prev) {
      const canvas = canvasRef.current;
      const viewW = canvas?.width ?? 400;
      const boatWy = 60 + stateRef.current.progress * (WORLD_LENGTH - 140);
      const cx = riverCenterX(boatWy, viewW);
      const hw = riverHalfWidth(boatWy);
      let bankSide: "left" | "right" = "left";
      for (const stop of RIVER_STOPS) {
        if (Math.abs(stop.t - stateRef.current.progress) < 0.08) {
          bankSide = stop.bank;
          break;
        }
      }
      stateRef.current.walkerWy = boatWy;
      stateRef.current.walkerWx =
        bankSide === "left" ? cx - hw - 10 : cx + hw + 10;
    }
  }, [onFoot]);

  useEffect(() => {
    if (Math.abs(stateRef.current.progress - progress) > 0.025) {
      stateRef.current.progress = progress;
    }
  }, [progress]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase());
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const blur = () => keysRef.current.clear();

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);

  const ripplesRef = useRef<Ripple[]>(
    Array.from({ length: MAX_RIPPLES }, () => ({
      active: false,
      wx: 0,
      wy: 0,
      radius: 0,
      alpha: 0,
    }))
  );

  const wakeRef = useRef<WakeDot[]>(
    Array.from({ length: MAX_WAKE }, () => ({
      active: false,
      wx: 0,
      wy: 0,
      life: 0,
    }))
  );

  const propsRef = useRef<FloatingProp[]>(
    Array.from({ length: 18 }, (_, i) => ({
      wx: 0,
      wy: 90 + i * 135,
      vx: 0,
      vy: 0,
      kind: i % 3 === 0 ? "leaf" : "lily",
    }))
  );

  const sceneryRef = useRef(
    Array.from({ length: 58 }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 13) % 233280) / 233280;
      return {
        wy: 40 + i * 44 + (r1 - 0.5) * 18,
        side: i % 2 === 0 ? -1 : 1,
        offset: 56 + r2 * 130,
        scale: 0.85 + r1 * 0.45,
        isFlower: i % 4 === 1,
        flowerColorIdx: i % 3,
      };
    })
  );

  const spawnRipple = (wx: number, wy: number) => {
    const pool = ripplesRef.current;
    const slot = pool.find((r) => !r.active) ?? pool[0];
    slot.active = true;
    slot.wx = wx;
    slot.wy = wy;
    slot.radius = 2;
    slot.alpha = 0.85;

    for (const p of propsRef.current) {
      const dx = p.wx - wx;
      const dy = p.wy - wy;
      const distSq = dx * dx + dy * dy;
      if (distSq > 1 && distSq < 2800) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / 53) * 0.9;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const viewW = canvas.width;
      const boatWy = 60 + stateRef.current.progress * (WORLD_LENGTH - 140);
      const boatWx = riverCenterX(boatWy, viewW);
      if (Math.hypot(boatWx - wx, boatWy - wy) < 45) {
        stateRef.current.bobVel += 0.45;
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const w = Math.max(240, Math.floor(window.innerWidth / PIXEL_SCALE));
      const h = Math.max(180, Math.floor(window.innerHeight / PIXEL_SCALE));
      canvas.width = w;
      canvas.height = h;
      ctx.imageSmoothingEnabled = false;

      for (let i = 0; i < propsRef.current.length; i++) {
        const prop = propsRef.current[i];
        if (prop.wx === 0) {
          const offset = ((i % 5) - 2) * 8;
          prop.wx = riverCenterX(prop.wy, w) + offset;
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    let lastTime = performance.now();
    let wakeCooldown = 0;
    let lastReportedProgress = stateRef.current.progress;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const deckStop = RIVER_STOPS[0];
    const deckWy = 60 + deckStop.t * (WORLD_LENGTH - 140);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      s.time += dt;

      const viewW = canvas.width;
      const viewH = canvas.height;
      const pal = s.isDark ? NIGHT_PALETTE : DAY_PALETTE;

      // --- 1. Boat physics ---
      if (!s.onFoot) {
        if (s.targetProgress !== null) {
          const diff = s.targetProgress - s.progress;
          s.velocity += diff * 10 * dt;
          s.velocity *= 0.84;
          s.progress += s.velocity * dt;
          if (Math.abs(diff) < 0.0012 && Math.abs(s.velocity) < 0.002) {
            s.progress = s.targetProgress;
            s.velocity = 0;
          }
        } else {
          if (s.isFloating) {
            s.velocity += (0.011 - s.velocity) * 2.2 * dt;
          } else {
            s.velocity *= 0.9;
          }
          s.progress += s.velocity * dt;
        }
      } else {
        s.velocity *= 0.85;
      }

      if (s.progress > 1) s.progress = 1;
      if (s.progress < 0) s.progress = 0;

      if (Math.abs(s.progress - lastReportedProgress) > 0.002) {
        lastReportedProgress = s.progress;
        onProgressChange(s.progress);
      }

      const springTarget = reducedMotion ? 0 : Math.sin(s.time * 2.4) * 1.1;
      s.bobVel += (springTarget - s.bobOffset) * 18 * dt;
      s.bobVel *= 0.88;
      s.bobOffset += s.bobVel * dt * 10;

      const boatWy = 60 + s.progress * (WORLD_LENGTH - 140);
      const boatWx = riverCenterX(boatWy, viewW);
      const aheadWx = riverCenterX(boatWy + 10, viewW);
      const targetAngle = Math.atan2(aheadWx - boatWx, 10) * -0.55;
      s.boatAngle += (targetAngle - s.boatAngle) * 6 * dt;

      // --- 1b. On-foot walking physics (bridges allow crossing river!) ---
      if (s.onFoot) {
        let moveX = 0;
        let moveY = 0;
        const keys = keysRef.current;
        if (keys.has("a") || keys.has("arrowleft")) moveX -= 1;
        if (keys.has("d") || keys.has("arrowright")) moveX += 1;
        if (keys.has("w") || keys.has("arrowup")) moveY -= 1;
        if (keys.has("s") || keys.has("arrowdown")) moveY += 1;

        if (moveX !== 0 || moveY !== 0) {
          s.walkTarget = null;
          const len = Math.hypot(moveX, moveY);
          const speed = 64;
          s.walkerWx += (moveX / len) * speed * dt;
          s.walkerWy += (moveY / len) * speed * dt;
          s.isWalking = true;
        } else if (s.walkTarget) {
          const dx = s.walkTarget.wx - s.walkerWx;
          const dy = s.walkTarget.wy - s.walkerWy;
          const dist = Math.hypot(dx, dy);
          if (dist < 2.5) {
            s.walkTarget = null;
            s.isWalking = false;
          } else {
            const speed = 64;
            s.walkerWx += (dx / dist) * speed * dt;
            s.walkerWy += (dy / dist) * speed * dt;
            s.isWalking = true;
          }
        } else {
          s.isWalking = false;
        }

        if (s.isWalking) {
          s.stepPhase += dt;
        }

        s.walkerWy = Math.max(24, Math.min(WORLD_LENGTH - 24, s.walkerWy));
        s.walkerWx = Math.max(12, Math.min(viewW - 12, s.walkerWx));

        // Prevent walking into water unless standing on a bridge
        const rCx = riverCenterX(s.walkerWy, viewW);
        const rHw = riverHalfWidth(s.walkerWy);
        if (!isOnBridge(s.walkerWy) && Math.abs(s.walkerWx - rCx) < rHw - 1) {
          if (s.walkerWx <= rCx) {
            s.walkerWx = rCx - rHw - 1;
          } else {
            s.walkerWx = rCx + rHw + 1;
          }
        }

        // Trigger stop card when walker steps near any little board/dock!
        let nearStop: RiverStop | null = null;
        for (const stop of RIVER_STOPS) {
          const stopWy = 60 + stop.t * (WORLD_LENGTH - 140);
          const cx = riverCenterX(stopWy, viewW);
          const hw = riverHalfWidth(stopWy);
          const boardX = stop.bank === "left" ? cx - hw - 14 : cx + hw + 14;
          if (Math.hypot(s.walkerWx - boardX, s.walkerWy - stopWy) < 28) {
            nearStop = stop;
            break;
          }
        }
        if (nearStop && nearStop.id !== s.lastNearStopId) {
          s.lastNearStopId = nearStop.id;
          onWalkerStopNear(nearStop);
        } else if (!nearStop) {
          s.lastNearStopId = null;
        }

        // Trigger /deck when stepping onto Deck porch
        const deckBankX = riverCenterX(deckWy, viewW) - riverHalfWidth(deckWy);
        if (
          !s.enteredDeck &&
          s.walkerWx <= deckBankX - 38 &&
          s.walkerWx >= deckBankX - 84 &&
          Math.abs(s.walkerWy - deckWy) <= 20
        ) {
          s.enteredDeck = true;
          onEnterDeck();
        }
      }

      const focusWy = s.onFoot ? s.walkerWy : boatWy;
      const camY = Math.max(
        0,
        Math.min(WORLD_LENGTH - viewH, focusWy - viewH * 0.44)
      );

      // Wake emitter
      wakeCooldown -= dt;
      if (!reducedMotion && Math.abs(s.velocity) > 0.003 && wakeCooldown <= 0) {
        wakeCooldown = 0.09;
        const wPool = wakeRef.current;
        const wSlot = wPool.find((w) => !w.active) ?? wPool[0];
        wSlot.active = true;
        wSlot.wx = boatWx + (Math.random() - 0.5) * 4;
        wSlot.wy = boatWy - 6;
        wSlot.life = 1;
      }

      // --- 2. Floating props physics ---
      for (const prop of propsRef.current) {
        if (!reducedMotion) {
          prop.vy += 2.2 * dt;
        }
        prop.wx += prop.vx * dt * 20;
        prop.wy += prop.vy * dt * 20;
        prop.vx *= 0.93;
        prop.vy *= 0.93;

        if (prop.wy > WORLD_LENGTH - 40) prop.wy = 40;
        const cx = riverCenterX(prop.wy, viewW);
        const hw = riverHalfWidth(prop.wy) - 6;
        if (prop.wx < cx - hw) {
          prop.wx = cx - hw;
          prop.vx = Math.abs(prop.vx) * 0.5;
        } else if (prop.wx > cx + hw) {
          prop.wx = cx + hw;
          prop.vx = -Math.abs(prop.vx) * 0.5;
        }
      }

      // --- 3. Render World ---
      pxRect(ctx, 0, 0, viewW, viewH, pal.meadowBase);

      const patchSpacing = 28;
      const firstRow = Math.floor(camY / patchSpacing);
      const lastRow = Math.ceil((camY + viewH) / patchSpacing);
      for (let r = firstRow; r <= lastRow; r++) {
        for (let c = 0; c < Math.ceil(viewW / 32); c++) {
          const hash = ((r * 73856093) ^ (c * 19349663)) >>> 0;
          if (hash % 5 === 0) {
            pxRect(ctx, c * 32 + (hash % 11), r * patchSpacing - camY, 6, 3, pal.meadowMid);
          } else if (hash % 7 === 0) {
            pxRect(ctx, c * 32 + (hash % 9), r * patchSpacing - camY, 4, 2, pal.meadowLight);
          }
        }
      }

      for (let sy = 0; sy < viewH; sy++) {
        const wy = camY + sy;
        const cx = Math.round(riverCenterX(wy, viewW));
        const hw = Math.round(riverHalfWidth(wy));

        const sandLeft = Math.sin(wy * 0.015) > 0.55;
        const sandRight = Math.cos(wy * 0.013) > 0.6;

        pxRect(ctx, cx - hw - 4, sy, 4, 1, sandLeft ? pal.sand : pal.bankEdge);
        pxRect(ctx, cx + hw, sy, 4, 1, sandRight ? pal.sand : pal.bankEdge);

        pxRect(ctx, cx - hw, sy, hw * 2, 1, pal.waterShallow);
        pxRect(ctx, cx - hw + 5, sy, Math.max(0, hw * 2 - 10), 1, pal.waterMid);
        const inner = Math.max(4, hw - 13);
        pxRect(ctx, cx - inner, sy, inner * 2, 1, pal.waterDeep);

        if ((Math.floor(wy + s.time * 14) % 23) === 0) {
          const glintX = cx + Math.round(Math.sin(wy * 0.09) * (hw * 0.45));
          pxRect(ctx, glintX, sy, 5, 1, pal.waterHighlight);
        }
      }

      // Wake & Ripples
      for (const w of wakeRef.current) {
        if (!w.active) continue;
        w.life -= dt * 1.4;
        if (w.life <= 0) {
          w.active = false;
          continue;
        }
        const sy = w.wy - camY;
        if (sy > -4 && sy < viewH + 4) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, w.life * 0.6);
          pxRect(ctx, w.wx, sy, 2, 1, pal.waterHighlight);
          ctx.restore();
        }
      }

      for (const rip of ripplesRef.current) {
        if (!rip.active) continue;
        rip.radius += 26 * dt;
        rip.alpha -= 0.9 * dt;
        if (rip.alpha <= 0) {
          rip.active = false;
          continue;
        }
        const sy = Math.round(rip.wy - camY);
        const sx = Math.round(rip.wx);
        const r = Math.round(rip.radius);
        ctx.save();
        ctx.globalAlpha = rip.alpha;
        ctx.fillStyle = pal.waterHighlight;
        for (let a = 0; a < 16; a++) {
          const theta = (a / 16) * Math.PI * 2;
          ctx.fillRect(
            sx + Math.round(Math.cos(theta) * r),
            sy + Math.round(Math.sin(theta) * r * 0.62),
            1,
            1
          );
        }
        ctx.restore();
      }

      for (const prop of propsRef.current) {
        const sy = prop.wy - camY;
        if (sy < -10 || sy > viewH + 10) continue;
        if (prop.kind === "lily") {
          pxCircle(ctx, prop.wx, sy, 3, pal.treeCanopy2);
          pxRect(ctx, prop.wx + 1, sy - 1, 1, 1, pal.flowerColors[2]);
        } else {
          pxRect(ctx, prop.wx, sy, 2, 2, "#d4844a");
        }
      }

      // Scenery (skip trees directly overlapping the Headwaters Deck boardwalk or bridges)
      const deckBankX = riverCenterX(deckWy, viewW) - riverHalfWidth(deckWy);
      for (const item of sceneryRef.current) {
        const sy = item.wy - camY;
        if (sy < -30 || sy > viewH + 30) continue;
        const cx = riverCenterX(item.wy, viewW);
        const hw = riverHalfWidth(item.wy);
        const sx = cx + item.side * (hw + item.offset * 0.55);

        if (
          item.side === -1 &&
          Math.abs(item.wy - deckWy) < 42 &&
          sx > deckBankX - 105
        ) {
          continue;
        }

        if (item.isFlower) {
          pxRect(ctx, sx, sy, 2, 2, pal.flowerColors[item.flowerColorIdx]);
          pxRect(ctx, sx + 3, sy + 2, 1, 1, pal.flowerColors[(item.flowerColorIdx + 1) % 3]);
        } else {
          drawPixelTree(ctx, sx, sy, item.scale, pal);
        }
      }

      // Deck Boardwalk at Stop 1
      const deckSy = deckWy - camY;
      if (deckSy > -50 && deckSy < viewH + 50) {
        drawDeckBoardwalk(ctx, deckBankX, deckSy, s.isDark, s.time, pal);
      }

      // Docks & stop markers
      for (const stop of RIVER_STOPS) {
        const stopWy = 60 + stop.t * (WORLD_LENGTH - 140);
        const stopSy = stopWy - camY;
        if (stopSy < -30 || stopSy > viewH + 30) continue;

        const cx = riverCenterX(stopWy, viewW);
        const hw = riverHalfWidth(stopWy);
        const bankX = stop.bank === "left" ? cx - hw : cx + hw;
        const isActive = s.activeStopId === stop.id;

        drawDockAndLantern(ctx, bankX, stopSy, stop.bank, s.isDark, isActive, s.time, pal);

        const bob = reducedMotion ? 0 : Math.round(Math.sin(s.time * 2.8 + stop.index) * 1.2);
        const badgeX = stop.bank === "left" ? bankX - 24 : bankX + 12;
        const badgeY = stopSy - 16 + bob;
        pxRect(ctx, badgeX - 1, badgeY - 1, 11, 9, isActive ? "#d97746" : "#2f6b47");
        pxRect(ctx, badgeX, badgeY, 9, 7, "#fbf8ee");
        ctx.fillStyle = "#1f241c";
        ctx.font = "bold 6px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(stop.index), badgeX + 4.5, badgeY + 4);
      }

      // Canal boat floats beneath bridges
      const boatSy = boatWy - camY + s.bobOffset;
      drawWoodenBoat(ctx, boatWx, boatSy, s.boatAngle, pal, s.isDark, !s.onFoot);

      // Walkable bridges spanning left <-> right banks
      for (const b of BRIDGES) {
        const bWy = 60 + b.t * (WORLD_LENGTH - 140);
        const bSy = bWy - camY;
        if (bSy < -24 || bSy > viewH + 24) continue;
        const bCx = riverCenterX(bWy, viewW);
        const bHw = riverHalfWidth(bWy);
        if (b.kind === "stone") {
          drawStoneBridge(ctx, bCx, bSy, bHw, pal);
        } else {
          drawWoodenBridge(ctx, bCx, bSy, bHw, pal);
        }
      }

      // Walkable character drawn on top of ground, docks, and bridges
      if (s.onFoot) {
        drawPixelWalker(ctx, s.walkerWx, s.walkerWy - camY, s.stepPhase, s.isWalking, pal);
      }

      if (s.isDark && !reducedMotion) {
        for (let f = 0; f < 10; f++) {
          const fx =
            ((f * 73 + Math.sin(s.time * 0.9 + f) * 18) % viewW + viewW) % viewW;
          const fy =
            ((f * 41 + Math.cos(s.time * 0.7 + f * 2) * 14) % viewH + viewH) % viewH;
          const glow = (Math.sin(s.time * 3 + f * 1.7) + 1) * 0.5;
          ctx.save();
          ctx.globalAlpha = 0.25 + glow * 0.65;
          pxRect(ctx, fx, fy, 1, 1, pal.lanternGlow);
          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [onProgressChange, onEnterDeck, onWalkerStopNear]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const s = stateRef.current;
    const boatWy = 60 + s.progress * (WORLD_LENGTH - 140);
    const focusWy = s.onFoot ? s.walkerWy : boatWy;
    const camY = Math.max(
      0,
      Math.min(WORLD_LENGTH - canvas.height, focusWy - canvas.height * 0.44)
    );
    const wy = camY + sy;

    const deckWy = 60 + RIVER_STOPS[0].t * (WORLD_LENGTH - 140);
    const deckBankX = riverCenterX(deckWy, canvas.width) - riverHalfWidth(deckWy);
    if (
      sx <= deckBankX - 36 &&
      sx >= deckBankX - 86 &&
      Math.abs(wy - deckWy) <= 24
    ) {
      onEnterDeck();
      return;
    }

    if (s.onFoot) {
      const boatWx = riverCenterX(boatWy, canvas.width);
      if (Math.hypot(sx - boatWx, wy - boatWy) < 22) {
        onBoardBoat();
        return;
      }
      const rCx = riverCenterX(wy, canvas.width);
      const rHw = riverHalfWidth(wy);
      if (!isOnBridge(wy) && Math.abs(sx - rCx) < rHw) {
        spawnRipple(sx, wy);
      } else {
        s.walkTarget = { wx: sx, wy };
      }
      return;
    }

    for (const stop of RIVER_STOPS) {
      const stopWy = 60 + stop.t * (WORLD_LENGTH - 140);
      const cx = riverCenterX(stopWy, canvas.width);
      const hw = riverHalfWidth(stopWy);
      const dockCenterX = stop.bank === "left" ? cx - hw - 6 : cx + hw + 6;
      if (Math.hypot(sx - dockCenterX, wy - stopWy) < 28) {
        onStopSelect(stop);
        return;
      }
    }

    spawnRipple(sx, wy);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      aria-label="Interactive pixel-art storybook river"
      style={{ imageRendering: "pixelated" }}
      className="block h-full w-full cursor-pointer select-none"
    />
  );
}
