"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";

const NAV_LINKS = [
  { href: "/", label: "Deck" },
  { href: "/river", label: "River" },
];

export default function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, mounted } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRiver = pathname?.startsWith("/river") || pathname === "/preview";
  const isDeck = pathname === "/" || pathname?.startsWith("/deck");

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-desk-border bg-desk-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-pixel text-base font-bold tracking-tight text-desk-ink transition-opacity hover:opacity-80"
        >
          <Image
            src="/images/logo.png"
            alt="Nathan Glen"
            width={28}
            height={28}
            priority
            unoptimized
            className="h-7 w-7 object-contain [image-rendering:pixelated]"
          />
          <span>Nathan Glen</span>
        </Link>

        {/* Primary River / Deck switcher */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/river" ? isRiver : isDeck;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-[4px] border-2 px-4 py-1 font-pixel text-sm font-semibold transition-all ${
                  active
                    ? "wood-button border-desk-border bg-accent text-accent-ink"
                    : "border-transparent text-desk-ink-muted hover:border-desk-border hover:bg-desk-muted hover:text-desk-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Day / Night Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted && theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="wood-button inline-flex h-9 items-center gap-2 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong"
          >
            {mounted && theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-lantern" />
                <span className="hidden sm:inline">Day</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-river" />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="wood-button flex h-9 w-9 items-center justify-center rounded-[4px] border-2 border-desk-border bg-desk-muted text-desk-ink md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t-2 border-desk-border bg-desk-surface px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/river" ? isRiver : isDeck;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-[4px] border-2 px-3 py-2 font-pixel text-sm font-semibold ${
                    active
                      ? "border-desk-border bg-accent text-accent-ink"
                      : "border-transparent text-desk-ink-muted hover:border-desk-border hover:bg-desk-muted hover:text-desk-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
