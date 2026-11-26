"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";

const NAV_LINKS = [
  { href: "/", label: "River" },
  { href: "/deck", label: "Deck" },
];

export default function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, mounted } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRiver = pathname === "/" || pathname === "/preview";
  const isDeck = pathname?.startsWith("/deck");

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-desk-border bg-desk-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-desk-ink transition-opacity hover:opacity-80"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm bg-river transition-colors"
            aria-hidden="true"
          />
          <span>Nathan Glen</span>
        </Link>

        {/* Primary River / Deck switcher */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? isRiver : isDeck;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-desk-ink-muted hover:bg-desk-muted hover:text-desk-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Light / Dark Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted && theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-desk-border bg-desk-bg px-3 text-xs font-medium text-desk-ink-muted transition-colors hover:border-desk-border-strong hover:text-desk-ink"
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
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-desk-border bg-desk-bg text-desk-ink md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-desk-border bg-desk-surface px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? isRiver : isDeck;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm ${
                    active
                      ? "bg-accent-soft font-medium text-accent"
                      : "text-desk-ink-muted hover:bg-desk-muted hover:text-desk-ink"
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
