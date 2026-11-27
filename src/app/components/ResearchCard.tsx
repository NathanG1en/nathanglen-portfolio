"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import FieldCard from "./FieldCard";

export default function ResearchCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <FieldCard id="research" className="lg:col-span-2">
      <div className="grid gap-5 sm:grid-cols-12 sm:items-start">
        <div className="relative h-44 w-full overflow-hidden rounded-[4px] border-2 border-desk-border bg-desk-muted sm:col-span-5 sm:h-48">
          <Image
            src="/images/Cancers.png"
            alt="Comparative oncology research diagram"
            fill
            sizes="(min-width: 1024px) 28vw, (min-width: 640px) 40vw, 100vw"
            className="object-contain p-3"
          />
        </div>

        <div className="flex flex-1 flex-col sm:col-span-7">
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Graim Lab — Comparative Oncology &amp; COSMIC Bias
          </h3>
          <p className="mt-1 text-xs text-desk-ink-muted">
            Dr. Kiley Graim · UF CISE · Jan 2025 – Jun 2026
          </p>

          <p className="mt-3 text-sm leading-relaxed text-desk-ink-muted">
            Investigating whether COSMIC gene enrichment introduces annotation
            bias when classifying canine cancer models as &ldquo;good&rdquo; or
            &ldquo;bad&rdquo; for studying human cancers.
          </p>

          {expanded && (
            <div className="mt-3 space-y-2 border-t-2 border-desk-border pt-3 text-xs leading-relaxed text-desk-ink-muted">
              <p>
                Comparative oncology relies on overlap in comparable genes
                between dogs and humans. Building on prior Differential Gene
                Expression Analysis, this project evaluates whether model
                suitability classifications stem from annotation disparities
                rather than biology.
              </p>
              <p>
                My work covers data cleaning, refining suitability metrics,
                paired t-tests and chi-square / non-parametric tests on DEG
                percentages, and training predictive models on canine cancer
                data to evaluate translation to human outcomes.
              </p>
            </div>
          )}

          <div className="mt-4">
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
          </div>
        </div>
      </div>
    </FieldCard>
  );
}
