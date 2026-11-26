"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Square } from "lucide-react";
import type { StopObjectKind } from "@/data/riverStops";
import {
  PIANO_VOICES,
  THOUSAND_MILES_RIFF,
  pianoEngine,
  type PianoVoice,
} from "@/lib/pianoAudio";

interface StopObject3DProps {
  kind: StopObjectKind;
  isDark: boolean;
}

const PIANO_NOTES: { label: string; freq: number; isSharp?: boolean; xPos: number }[] = [
  { label: "F4", freq: 349.23, xPos: -1.35 },
  { label: "F#4", freq: 369.99, isSharp: true, xPos: -1.21 },
  { label: "G4", freq: 392.0, xPos: -1.08 },
  { label: "G#4", freq: 415.3, isSharp: true, xPos: -0.94 },
  { label: "A4", freq: 440.0, xPos: -0.81 },
  { label: "A#4", freq: 466.16, isSharp: true, xPos: -0.67 },
  { label: "B4", freq: 493.88, xPos: -0.54 },
  { label: "C5", freq: 523.25, xPos: -0.27 },
  { label: "C#5", freq: 554.37, isSharp: true, xPos: -0.13 },
  { label: "D5", freq: 587.33, xPos: 0.0 },
  { label: "D#5", freq: 622.25, isSharp: true, xPos: 0.14 },
  { label: "E5", freq: 659.25, xPos: 0.27 },
  { label: "F5", freq: 698.46, xPos: 0.54 },
  { label: "F#5", freq: 739.99, isSharp: true, xPos: 0.68 },
  { label: "G5", freq: 783.99, xPos: 0.81 },
  { label: "G#5", freq: 830.61, isSharp: true, xPos: 0.95 },
  { label: "A5", freq: 880.0, xPos: 1.08 },
  { label: "A#5", freq: 932.33, isSharp: true, xPos: 1.22 },
  { label: "B5", freq: 987.77, xPos: 1.35 },
];

function makePixelTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function StopObject3D({ kind, isDark }: StopObject3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [sportBall, setSportBall] = useState<"pickleball" | "basketball">("pickleball");
  const [isPlayingRiff, setIsPlayingRiff] = useState(false);
  const [pianoVoice, setPianoVoice] = useState<PianoVoice>("piano");
  const pianoVoiceRef = useRef<PianoVoice>("piano");
  pianoVoiceRef.current = pianoVoice;

  useEffect(() => {
    if (kind === "piano") {
      pianoEngine.preloadVoice(pianoVoice);
    }
  }, [kind, pianoVoice]);

  const keyPressRef = useRef<Record<string, number>>({});
  const bounceRef = useRef({ y: 0, vy: 0, squash: 1 });
  const pulseRef = useRef(0);
  const spinBoostRef = useRef({ vx: 0, vy: 0 });
  const riffTimersRef = useRef<number[]>([]);

  const playPianoFreq = (label: string, freq: number) => {
    keyPressRef.current[label] = 1;
    pianoEngine.play(freq, pianoVoiceRef.current, 1.15);
  };

  const toggleRiff = () => {
    if (isPlayingRiff) {
      riffTimersRef.current.forEach((id) => window.clearTimeout(id));
      riffTimersRef.current = [];
      setIsPlayingRiff(false);
      return;
    }

    setIsPlayingRiff(true);
    let elapsed = 0;
    THOUSAND_MILES_RIFF.forEach((step) => {
      const id = window.setTimeout(() => {
        for (const noteLabel of step.notes) {
          const found = PIANO_NOTES.find((n) => n.label === noteLabel);
          if (found) playPianoFreq(found.label, found.freq);
        }
      }, elapsed);
      riffTimersRef.current.push(id);
      elapsed += step.durationMs;
    });

    const endId = window.setTimeout(() => {
      setIsPlayingRiff(false);
    }, elapsed + 180);
    riffTimersRef.current.push(endId);
  };

  useEffect(() => {
    return () => {
      riffTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [kind]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    setWebglFailed(false);
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 220;
    // Render at crisp half-res pixel ratio for unified pixel-art aesthetic + performance
    renderer.setPixelRatio(1);
    renderer.setSize(Math.floor(width / 2), Math.floor(height / 2), false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.imageRendering = "pixelated";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.15, 4.3);
    camera.lookAt(0, 0, 0);

    // Warm storybook lighting
    const hemi = new THREE.HemisphereLight(
      isDark ? 0xaec6d8 : 0xfff7e6,
      isDark ? 0x1c2822 : 0x4c6844,
      1.35
    );
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfff1d6, 1.4);
    dir.position.set(3, 5, 4);
    scene.add(dir);

    const root = new THREE.Group();
    scene.add(root);

    // Track clickable meshes
    const interactiveMeshes: THREE.Object3D[] = [];
    const pianoKeyMeshes: { mesh: THREE.Mesh; label: string; freq: number; baseY: number }[] = [];
    let compassNeedle: THREE.Object3D | null = null;
    let lanternGroup: THREE.Object3D | null = null;
    const helixNodes: THREE.Mesh[] = [];

    if (kind === "compass") {
      const faceTex = makePixelTexture(64, (ctx, s) => {
        ctx.fillStyle = "#f4eedc";
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = "#8a6d4b";
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, s - 8, s - 8);
        ctx.fillStyle = "#245c43";
        ctx.fillRect(30, 8, 4, 10);
        ctx.fillRect(30, 46, 4, 10);
        ctx.fillRect(8, 30, 10, 4);
        ctx.fillRect(46, 30, 10, 4);
      });

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.18, 0.28, 24),
        new THREE.MeshStandardMaterial({ color: 0xc29248, roughness: 0.45, metalness: 0.35 })
      );
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 0.3, 24),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.7 })
      );
      const needle = new THREE.Group();
      const north = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.72, 4),
        new THREE.MeshStandardMaterial({ color: 0xc2593f })
      );
      north.position.set(0, 0.2, -0.34);
      north.rotation.x = -Math.PI / 2;
      const south = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.72, 4),
        new THREE.MeshStandardMaterial({ color: 0x355e7d })
      );
      south.position.set(0, 0.2, 0.34);
      south.rotation.x = Math.PI / 2;
      needle.add(north, south);
      compassNeedle = needle;

      root.add(rim, face, needle);
      root.rotation.x = 0.55;
      interactiveMeshes.push(rim, face);
    } else if (kind === "piano") {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.36, 1.45),
        new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.75 })
      );
      body.position.y = -0.18;
      const backboard = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.72, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x452b19, roughness: 0.8 })
      );
      backboard.position.set(0, 0.3, -0.55);
      root.add(body, backboard);

      PIANO_NOTES.forEach((n) => {
        const isSharp = Boolean(n.isSharp);
        const geo = isSharp
          ? new THREE.BoxGeometry(0.14, 0.16, 0.68)
          : new THREE.BoxGeometry(0.24, 0.14, 1.05);
        const mat = new THREE.MeshStandardMaterial({
          color: isSharp ? 0x1e201e : 0xf7f3e8,
          roughness: 0.6,
        });
        const mesh = new THREE.Mesh(geo, mat);
        const baseY = isSharp ? 0.11 : 0.04;
        mesh.position.set(n.xPos, baseY, isSharp ? -0.14 : 0.08);
        root.add(mesh);
        interactiveMeshes.push(mesh);
        pianoKeyMeshes.push({ mesh, label: n.label, freq: n.freq, baseY });
      });

      root.rotation.x = 0.42;
    } else if (kind === "helix") {
      const pairColors = [0x68b88e, 0xdf7a61, 0x5da9b8, 0xe8c56b];
      for (let i = 0; i < 10; i++) {
        const y = (i - 4.5) * 0.25;
        const a = i * 0.58;
        const x1 = Math.cos(a) * 0.62;
        const z1 = Math.sin(a) * 0.62;
        const x2 = -x1;
        const z2 = -z1;

        const n1 = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 12, 10),
          new THREE.MeshStandardMaterial({ color: pairColors[i % 2], roughness: 0.5 })
        );
        n1.position.set(x1, y, z1);
        const n2 = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 12, 10),
          new THREE.MeshStandardMaterial({ color: pairColors[(i % 2) + 2], roughness: 0.5 })
        );
        n2.position.set(x2, y, z2);

        const rung = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 1.24, 8),
          new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.7 })
        );
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -a;

        root.add(n1, n2, rung);
        helixNodes.push(n1, n2);
        interactiveMeshes.push(n1, n2, rung);
      }
      root.rotation.z = 0.2;
    } else if (kind === "baseball") {
      const ballTex = makePixelTexture(64, (ctx, s) => {
        ctx.fillStyle = "#f5f1e4";
        ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = "#c24438";
        for (let i = 0; i < s; i += 4) {
          const offset = Math.round(Math.sin((i / s) * Math.PI * 2) * 8);
          ctx.fillRect(16 + offset, i, 2, 2);
          ctx.fillRect(46 - offset, i, 2, 2);
        }
      });
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 22, 18),
        new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.65 })
      );
      root.add(sphere);
      interactiveMeshes.push(sphere);
    } else if (kind === "ball") {
      const isPickle = sportBall === "pickleball";
      const ballTex = makePixelTexture(64, (ctx, s) => {
        ctx.fillStyle = isPickle ? "#d9e858" : "#cf6638";
        ctx.fillRect(0, 0, s, s);
        if (isPickle) {
          ctx.fillStyle = "#2b3022";
          for (let y = 8; y < s; y += 14) {
            for (let x = 8; x < s; x += 14) {
              ctx.fillRect(x, y, 4, 4);
            }
          }
        } else {
          ctx.fillStyle = "#1f1a18";
          ctx.fillRect(0, 30, s, 3);
          ctx.fillRect(30, 0, 3, s);
        }
      });

      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 22, 18),
        new THREE.MeshStandardMaterial({ map: ballTex, roughness: isPickle ? 0.45 : 0.72 })
      );
      root.add(sphere);
      interactiveMeshes.push(sphere);
    } else if (kind === "trail") {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 2.2, 10),
        new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.85 })
      );
      const sign1 = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.3, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xb47c4c, roughness: 0.8 })
      );
      sign1.position.set(0.32, 0.55, 0);
      sign1.rotation.y = 0.2;

      const sign2 = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.28, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x245c43, roughness: 0.8 })
      );
      sign2.position.set(-0.26, 0.15, 0);
      sign2.rotation.y = -0.25;

      const lantern = new THREE.Group();
      lantern.position.set(-0.62, 0.78, 0.15);
      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.3, 0.24),
        new THREE.MeshStandardMaterial({
          color: 0xffd966,
          emissive: 0xffb833,
          emissiveIntensity: 0.8,
        })
      );
      bulb.position.y = -0.22;
      lantern.add(bulb);
      lanternGroup = lantern;

      root.add(post, sign1, sign2, lantern);
      interactiveMeshes.push(post, sign1, sign2, bulb);
    }

    // Grab-to-spin spring inertia state
    let isDragging = false;
    let movedDuringDrag = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0.008;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDuringDrag = false;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) movedDuringDrag = true;
      lastX = e.clientX;
      lastY = e.clientY;

      // Allow spin on all non-piano objects, or gentler rotation on piano
      const sens = kind === "piano" ? 0.005 : 0.011;
      root.rotation.y += dx * sens;
      root.rotation.x = Math.max(-0.9, Math.min(1.1, root.rotation.x + dy * sens));
      velY = dx * sens * 0.55;
      velX = dy * sens * 0.55;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      if (!movedDuringDrag) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          const hitMesh = hits[0].object;
          if (kind === "piano") {
            const matched = pianoKeyMeshes.find((k) => k.mesh === hitMesh);
            if (matched) playPianoFreq(matched.label, matched.freq);
          } else if (kind === "ball") {
            bounceRef.current.vy = 5.4;
            bounceRef.current.squash = 1.18;
          } else if (kind === "baseball") {
            spinBoostRef.current.vy = 0.22;
            spinBoostRef.current.vx = 0.06;
          } else if (kind === "helix") {
            pulseRef.current = 1;
          } else if (kind === "compass") {
            spinBoostRef.current.vy = 0.18;
          } else if (kind === "trail") {
            pulseRef.current = 1;
          }
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", () => {
      isDragging = false;
    });

    let rafId = 0;
    let prev = performance.now();
    let elapsed = 0;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) {
        prev = now;
        return;
      }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      if (!isDragging) {
        velY += spinBoostRef.current.vy;
        velX += spinBoostRef.current.vx;
        spinBoostRef.current.vy *= 0.8;
        spinBoostRef.current.vx *= 0.8;

        root.rotation.y += velY;
        root.rotation.x = Math.max(-0.9, Math.min(1.1, root.rotation.x + velX));

        const idleSpin = kind === "piano" || reducedMotion ? 0 : 0.004;
        velY = velY * 0.94 + idleSpin * 0.06;
        velX *= 0.92;
      }

      // Specific object spring micro-physics
      if (kind === "piano") {
        for (const k of pianoKeyMeshes) {
          const press = keyPressRef.current[k.label] ?? 0;
          if (press > 0.01) {
            keyPressRef.current[k.label] = press * 0.82;
          } else {
            keyPressRef.current[k.label] = 0;
          }
          k.mesh.position.y = k.baseY - keyPressRef.current[k.label] * 0.08;
        }
      } else if (kind === "ball") {
        const b = bounceRef.current;
        b.vy -= 18 * dt;
        b.y += b.vy * dt;
        if (b.y < -0.35) {
          b.y = -0.35;
          b.vy = Math.abs(b.vy) * 0.72;
          if (b.vy < 0.35) b.vy = 0;
          b.squash = 0.82;
        }
        b.squash += (1 - b.squash) * 12 * dt;
        root.position.y = b.y + 0.15;
        root.scale.set(1 / Math.sqrt(b.squash), b.squash, 1 / Math.sqrt(b.squash));
      } else if (kind === "compass" && compassNeedle) {
        compassNeedle.rotation.y = Math.sin(elapsed * 2.5) * 0.14 - root.rotation.y;
      } else if (kind === "helix") {
        if (pulseRef.current > 0.01) {
          pulseRef.current *= 0.93;
          helixNodes.forEach((n, idx) => {
            const s = 1 + Math.sin(elapsed * 14 - idx * 0.4) * 0.25 * pulseRef.current;
            n.scale.setScalar(s);
          });
        }
      } else if (kind === "trail" && lanternGroup) {
        lanternGroup.rotation.z =
          Math.sin(elapsed * 2.4) * (0.08 + pulseRef.current * 0.35);
        pulseRef.current *= 0.94;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
    };
  }, [kind, isDark, sportBall]);

  return (
    <div className="relative flex flex-col">
      <div
        ref={containerRef}
        style={{ touchAction: "none" }}
        className="relative h-52 w-full cursor-grab overflow-hidden rounded-[4px] border-2 border-desk-border bg-desk-muted active:cursor-grabbing"
      >
        {webglFailed && (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-desk-ink-muted">
            Interactive 3D view requires WebGL support in this browser.
          </div>
        )}
      </div>

      {/* Extra interactive controls for Piano & Court balls */}
      {kind === "piano" && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-[11px]"
            role="group"
            aria-label="Piano sound"
          >
            {PIANO_VOICES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPianoVoice(item.id)}
                className={`rounded-[2px] px-2 py-0.5 font-semibold transition-colors ${
                  pianoVoice === item.id
                    ? "bg-desk-surface text-desk-ink shadow-sm"
                    : "text-desk-ink-muted hover:text-desk-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleRiff}
            className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-accent px-3 py-1 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
          >
            {isPlayingRiff ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                Stop
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Play riff
              </>
            )}
          </button>
        </div>
      )}

      {kind === "ball" && (
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-xs">
            <button
              type="button"
              onClick={() => setSportBall("pickleball")}
              className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
                sportBall === "pickleball"
                  ? "bg-desk-surface text-desk-ink shadow-sm"
                  : "text-desk-ink-muted"
              }`}
            >
              Pickleball
            </button>
            <button
              type="button"
              onClick={() => setSportBall("basketball")}
              className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
                sportBall === "basketball"
                  ? "bg-desk-surface text-desk-ink shadow-sm"
                  : "text-desk-ink-muted"
              }`}
            >
              Basketball
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              bounceRef.current.vy = 5.4;
              bounceRef.current.squash = 1.18;
            }}
            className="wood-button rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong"
          >
            Bounce
          </button>
        </div>
      )}
    </div>
  );
}
