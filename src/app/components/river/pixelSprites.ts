/**
 * Crisp pixel-art drawing helpers for the storybook river world.
 * Drawn onto a low-resolution canvas (pixelScale = 3) with integer coordinates
 * so shapes feel lush and storybook-like without looking like Minecraft blocks.
 */

export interface RiverPalette {
  meadowBase: string;
  meadowMid: string;
  meadowLight: string;
  meadowDark: string;
  bankEdge: string;
  sand: string;
  sandShadow: string;
  waterShallow: string;
  waterMid: string;
  waterDeep: string;
  waterHighlight: string;
  woodLight: string;
  woodDark: string;
  woodTrim: string;
  stoneLight: string;
  stoneDark: string;
  treeCanopy1: string;
  treeCanopy2: string;
  treeCanopy3: string;
  treeTrunk: string;
  lanternGlow: string;
  flowerColors: string[];
}

export const DAY_PALETTE: RiverPalette = {
  meadowBase: "#689b4d",
  meadowMid: "#5b8c43",
  meadowLight: "#82b45c",
  meadowDark: "#456e35",
  bankEdge: "#8a6d4b",
  sand: "#e6d3a3",
  sandShadow: "#cbb482",
  waterShallow: "#6eaeb0",
  waterMid: "#4a879a",
  waterDeep: "#36687c",
  waterHighlight: "#a8dcd8",
  woodLight: "#c08956",
  woodDark: "#7b4e2b",
  woodTrim: "#9e693b",
  stoneLight: "#c4beae",
  stoneDark: "#8f897a",
  treeCanopy1: "#3d6b35",
  treeCanopy2: "#558a42",
  treeCanopy3: "#75ab53",
  treeTrunk: "#6e472b",
  lanternGlow: "#ffd966",
  flowerColors: ["#f7e27d", "#f28c7d", "#f5f2eb"],
};

export const NIGHT_PALETTE: RiverPalette = {
  meadowBase: "#243b2c",
  meadowMid: "#1e3226",
  meadowLight: "#314d39",
  meadowDark: "#15241b",
  bankEdge: "#44382c",
  sand: "#756a52",
  sandShadow: "#59503d",
  waterShallow: "#2b525c",
  waterMid: "#1e3d4c",
  waterDeep: "#142a38",
  waterHighlight: "#6ba4ad",
  woodLight: "#78553a",
  woodDark: "#4a3220",
  woodTrim: "#61432c",
  stoneLight: "#676b6d",
  stoneDark: "#464a4d",
  treeCanopy1: "#162a1e",
  treeCanopy2: "#213c2a",
  treeCanopy3: "#2e5238",
  treeTrunk: "#3c291c",
  lanternGlow: "#ffca58",
  flowerColors: ["#c7b86f", "#b6746b", "#9bb0a5"],
};

export function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function pxCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.fillStyle = color;
  const rx = Math.round(cx);
  const ry = Math.round(cy);
  const r2 = r * r;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r2) {
        ctx.fillRect(rx + dx, ry + dy, 1, 1);
      }
    }
  }
}

export function drawPixelTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pal: RiverPalette
) {
  const s = scale;
  pxCircle(ctx, x + 2 * s, y + 2 * s, Math.round(6 * s), pal.meadowDark);
  pxRect(ctx, x - 1.5 * s, y - 3 * s, 3 * s, 6 * s, pal.treeTrunk);
  pxCircle(ctx, x - 3 * s, y - 5 * s, Math.round(5 * s), pal.treeCanopy1);
  pxCircle(ctx, x + 3 * s, y - 5 * s, Math.round(4.5 * s), pal.treeCanopy1);
  pxCircle(ctx, x, y - 8 * s, Math.round(6 * s), pal.treeCanopy2);
  pxCircle(ctx, x - 1 * s, y - 10 * s, Math.round(4 * s), pal.treeCanopy3);
}

export function drawDockAndLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bank: "left" | "right",
  isDark: boolean,
  isActive: boolean,
  time: number,
  pal: RiverPalette
) {
  const dir = bank === "left" ? 1 : -1;
  const dockX = bank === "left" ? x - 6 : x - 18;

  pxRect(ctx, dockX + 1, y + 3, 24, 9, pal.waterDeep);

  pxRect(ctx, dockX, y - 3, 24, 10, pal.woodDark);
  for (let i = 0; i < 4; i++) {
    pxRect(ctx, dockX + i * 6 + 1, y - 2, 4, 8, pal.woodLight);
  }
  pxRect(ctx, dockX + 1, y - 5, 2, 4, pal.woodDark);
  pxRect(ctx, dockX + 21, y - 5, 2, 4, pal.woodDark);

  const postX = bank === "left" ? dockX + 2 : dockX + 20;
  pxRect(ctx, postX, y - 13, 2, 10, pal.woodDark);
  pxRect(ctx, postX + dir, y - 13, 3, 1, pal.woodDark);
  const lanternX = postX + dir * 2;
  const lanternY = y - 11;

  if (isDark || isActive) {
    const pulse = 5 + Math.round(Math.sin(time * 4) * 1);
    ctx.save();
    ctx.globalAlpha = isDark ? 0.28 : 0.18;
    pxCircle(ctx, lanternX, lanternY, pulse, pal.lanternGlow);
    ctx.restore();
  }
  pxRect(ctx, lanternX - 1, lanternY - 1, 3, 3, pal.lanternGlow);
}

/**
 * Draws the wooden boardwalk & storybook Deck landing connected to the Headwaters dock
 * so visitors can step out of the boat and walk straight onto the Deck.
 */
export function drawDeckBoardwalk(
  ctx: CanvasRenderingContext2D,
  bankX: number,
  y: number,
  isDark: boolean,
  time: number,
  pal: RiverPalette
) {
  // Path connecting dock to deck porch
  const pathX = Math.round(bankX - 42);
  pxRect(ctx, pathX, y - 3, 38, 9, pal.woodDark);
  for (let px = pathX + 2; px < bankX - 6; px += 5) {
    pxRect(ctx, px, y - 2, 3, 7, pal.woodLight);
  }

  // Larger timber Deck platform on the bank
  const deckX = Math.round(bankX - 82);
  const deckY = Math.round(y - 16);
  const deckW = 42;
  const deckH = 34;

  // Ground shadow
  pxRect(ctx, deckX + 2, deckY + 3, deckW, deckH, pal.meadowDark);
  // Outer timber frame
  pxRect(ctx, deckX, deckY, deckW, deckH, pal.woodDark);
  // Deck planks
  for (let row = 0; row < 5; row++) {
    pxRect(
      ctx,
      deckX + 2,
      deckY + 2 + row * 6,
      deckW - 4,
      5,
      row % 2 === 0 ? pal.woodLight : pal.woodTrim
    );
  }
  // Corner railing posts
  pxRect(ctx, deckX, deckY - 3, 3, 5, pal.woodDark);
  pxRect(ctx, deckX + deckW - 3, deckY - 3, 3, 5, pal.woodDark);
  pxRect(ctx, deckX, deckY + deckH - 3, 3, 5, pal.woodDark);
  pxRect(ctx, deckX + deckW - 3, deckY + deckH - 3, 3, 5, pal.woodDark);

  // Warm lantern on the deck porch
  const lx = deckX + 7;
  const ly = deckY + 7;
  ctx.save();
  ctx.globalAlpha = isDark ? 0.35 : 0.2;
  pxCircle(ctx, lx, ly, 7 + Math.round(Math.sin(time * 3.5)), pal.lanternGlow);
  ctx.restore();
  pxRect(ctx, lx - 1, ly - 1, 3, 3, pal.lanternGlow);

  // Small painted wooden "DECK" signpost
  const bob = Math.round(Math.sin(time * 2.5) * 1);
  pxRect(ctx, deckX + 10, deckY - 12 + bob, 24, 9, pal.woodDark);
  pxRect(ctx, deckX + 11, deckY - 11 + bob, 22, 7, "#f6f4ef");
  ctx.fillStyle = "#1f241c";
  ctx.font = "bold 5px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DECK", deckX + 22, deckY - 7 + bob);
}

export function drawWoodenBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  pal: RiverPalette,
  isDark: boolean,
  hasPassenger: boolean
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);

  pxRect(ctx, -10, 4, 20, 5, pal.waterDeep);

  pxRect(ctx, -10, -4, 20, 9, pal.woodDark);
  pxRect(ctx, -9, -3, 18, 7, pal.woodLight);
  pxRect(ctx, -7, -2, 14, 1, pal.woodDark);
  pxRect(ctx, -7, 1, 14, 1, pal.woodDark);
  pxRect(ctx, -4, 4, 8, 2, "#355e7d");

  if (hasPassenger) {
    pxRect(ctx, -2, -6, 4, 4, "#f1efe9");
    pxRect(ctx, -1, -9, 3, 3, "#e6b89c");
    pxRect(ctx, -1, -10, 3, 1, "#2f6b47");
  }

  pxRect(ctx, 5, -3, 2, 2, pal.lanternGlow);
  if (isDark) {
    ctx.globalAlpha = 0.28;
    pxCircle(ctx, 6, -2, 6, pal.lanternGlow);
  }

  ctx.restore();
}

/**
 * Draws the tiny pixel-art character when walking on land / boardwalk.
 */
export function drawPixelWalker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  stepPhase: number,
  isWalking: boolean,
  pal: RiverPalette
) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stride = isWalking ? Math.round(Math.sin(stepPhase * 12)) : 0;

  // Ground shadow
  ctx.save();
  ctx.globalAlpha = 0.35;
  pxRect(ctx, rx - 3, ry + 2, 6, 2, pal.meadowDark);
  ctx.restore();

  // Legs
  pxRect(ctx, rx - 2, ry - 1 + (stride > 0 ? -1 : 0), 2, 3, "#2b3a4a");
  pxRect(ctx, rx, ry - 1 + (stride < 0 ? -1 : 0), 2, 3, "#2b3a4a");
  // Sweater
  pxRect(ctx, rx - 2, ry - 5, 4, 4, "#f1efe9");
  // Head + forest cap
  pxRect(ctx, rx - 2, ry - 8, 4, 3, "#e6b89c");
  pxRect(ctx, rx - 2, ry - 9, 4, 1, "#2f6b47");
}

export function drawStoneBridge(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfWidth: number,
  pal: RiverPalette
) {
  const left = Math.round(centerX - halfWidth - 12);
  const width = Math.round((halfWidth + 12) * 2);

  ctx.save();
  ctx.globalAlpha = 0.35;
  pxRect(ctx, left + 4, y + 7, width - 8, 8, pal.waterDeep);
  ctx.restore();

  // Wide walkable stone bridge deck
  pxRect(ctx, left, y - 7, width, 14, pal.stoneDark);
  pxRect(ctx, left, y - 6, width, 10, pal.stoneLight);
  // Subtle arch shadow underneath
  pxRect(ctx, Math.round(centerX - 14), y + 4, 28, 3, pal.waterDeep);

  // Parapet stone bricks along top/bottom rails
  for (let bx = left + 2; bx < left + width - 4; bx += 7) {
    pxRect(ctx, bx, y - 8, 5, 2, pal.stoneLight);
    pxRect(ctx, bx, y + 6, 5, 2, pal.stoneDark);
  }

  pxCircle(ctx, left + 12, y - 4, 4, pal.treeCanopy2);
  pxCircle(ctx, left + 17, y - 2, 3, pal.treeCanopy3);
  pxCircle(ctx, left + width - 14, y - 4, 4, pal.treeCanopy2);
}

/**
 * Draws a walkable wooden plank footbridge across the river.
 */
export function drawWoodenBridge(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfWidth: number,
  pal: RiverPalette
) {
  const left = Math.round(centerX - halfWidth - 10);
  const width = Math.round((halfWidth + 10) * 2);

  // Water shadow beneath planks
  ctx.save();
  ctx.globalAlpha = 0.35;
  pxRect(ctx, left + 4, y + 6, width - 8, 7, pal.waterDeep);
  ctx.restore();

  // Support beams
  pxRect(ctx, left, y - 6, width, 12, pal.woodDark);
  // Cross planks
  for (let px = left + 2; px < left + width - 3; px += 5) {
    pxRect(ctx, px, y - 5, 3, 10, pal.woodLight);
  }
  // Railing posts on ends and center
  pxRect(ctx, left + 1, y - 8, 2, 3, pal.woodDark);
  pxRect(ctx, left + width - 3, y - 8, 2, 3, pal.woodDark);
  pxRect(ctx, left + 1, y + 5, 2, 3, pal.woodDark);
  pxRect(ctx, left + width - 3, y + 5, 2, 3, pal.woodDark);
}
