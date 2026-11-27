"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import FieldCard from "./FieldCard";
import { RESEARCH_ITEMS, type ResearchItem } from "@/data/research";

interface ResearchCardProps {
  item?: ResearchItem;
  id?: string;
}

export default function ResearchCard({
  item = RESEARCH_ITEMS[0],
  id = "research",
}: ResearchCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (!item) return null;

  const hasImage = Boolean(item.image);

  return (
    <FieldCard id={id} className="lg:col-span-2">
      <div className="grid gap-5 sm:grid-cols-12 sm:items-start">
        {hasImage && item.image && (
          <div className="relative h-44 w-full overflow-hidden rounded-[4px] border-2 border-desk-border bg-desk-muted sm:col-span-5 sm:h-48">
            <Image
              src={item.image}
              alt={item.imageAlt || item.title}
              fill
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 40vw, 100vw"
              className="object-contain p-3"
            />
          </div>
        )}

        <div className={`flex flex-1 flex-col ${hasImage ? "sm:col-span-7" : "sm:col-span-12"}`}>
          <div className="flex flex-wrap items-center gap-2">
            {item.journal && (
              <span className="rounded-[2px] border border-desk-border bg-accent/15 px-2 py-0.5 font-pixel text-[10px] font-bold text-accent">
                {item.journal}
              </span>
            )}
            <span className="font-mono text-[11px] text-desk-ink-muted">
              {item.lab} · {item.period}
            </span>
          </div>

          <h3 className="mt-1.5 font-pixel text-xl font-bold tracking-tight text-desk-ink">
            {item.title}
          </h3>

          {item.authors && (
            <p className="mt-1 text-xs italic text-desk-ink-muted">
              {item.authors}
            </p>
          )}

          <p className="mt-3 text-sm leading-relaxed text-desk-ink-muted">
            {item.summary}
          </p>

          {expanded && item.details && item.details.length > 0 && (
            <div className="mt-3 space-y-2 border-t-2 border-desk-border pt-3 text-xs leading-relaxed text-desk-ink-muted">
              {item.details.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          )}

          {item.tags && item.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] border border-desk-border bg-desk-muted px-2 py-0.5 font-pixel text-[10px] text-desk-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-accent px-3 py-1.5 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
              >
                <span>{item.linkLabel || "Read paper"}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            {item.details && item.details.length > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
              >
                {expanded ? (
                  <>
                    Show less
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Read details
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </FieldCard>
  );
}
