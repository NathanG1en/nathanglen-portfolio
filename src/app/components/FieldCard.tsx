"use client";

import { useRef, useState } from "react";

interface FieldCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  interactiveLabel?: string;
  id?: string;
}

/**
 * Pixel-art timber-framed parchment board with subtle corner nails and pointer tilt.
 */
export default function FieldCard({
  children,
  className = "",
  onClick,
  interactiveLabel,
  id,
}: FieldCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = (0.5 - py) * 3.5;
    const ry = (px - 0.5) * 3.5;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={interactiveLabel}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-2px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: tilt.active
          ? "transform 120ms ease-out, box-shadow 200ms ease, border-color 200ms ease"
          : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease",
      }}
      className={`wood-panel group relative flex flex-col overflow-hidden rounded-[6px] border-2 border-desk-border bg-desk-surface p-5 shadow-card hover:border-desk-border-strong hover:shadow-card-hover ${
        onClick
          ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          : ""
      } ${className}`}
    >
      {/* 4 subtle pixel brass corner nails */}
      <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
      <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-1.5 w-1.5 bg-desk-border opacity-55" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,214,0.14), transparent 62%)`,
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
