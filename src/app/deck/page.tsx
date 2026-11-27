"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FileText, Github, Linkedin, Mail, RotateCcw, Shuffle } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/data/projects";
import { RESEARCH_ITEMS, type ResearchItem } from "@/data/research";
import ProjectCard from "@/app/components/ProjectCard";
import ProjectModal from "@/app/components/ProjectModal";
import ResearchCard from "@/app/components/ResearchCard";
import ExperienceCard from "@/app/components/ExperienceCard";
import PianoCard from "@/app/components/toys/PianoCard";
import CourtCard from "@/app/components/toys/CourtCard";
import MilesCard from "@/app/components/toys/MilesCard";
import LearningCard from "@/app/components/toys/LearningCard";
import PokemonWildcard from "@/app/components/toys/PokemonWildcard";
import ContactForm from "@/app/components/ContactForm";
import DeckPierStrip from "@/app/components/river/DeckPierStrip";

type DeckFilter = "all" | "work" | "research" | "hobbies";

type DeckEntry =
  | { id: string; category: "hobbies"; kind: "piano" | "court" | "miles" | "pokemon" }
  | { id: string; category: "research"; kind: "research"; research: ResearchItem; isPrimary?: boolean }
  | { id: string; category: "research"; kind: "learning" }
  | { id: string; category: "work"; kind: "experience" }
  | { id: string; category: "work"; kind: "project"; project: ProjectItem };

const RESEARCH_ENTRIES: DeckEntry[] = RESEARCH_ITEMS.map((item, idx) => ({
  id: `research-${item.id}`,
  category: "research",
  kind: "research",
  research: item,
  isPrimary: idx === 0,
}));

const byId = (id: string): ProjectItem =>
  PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];

const BASE_DECK: DeckEntry[] = [
  { id: "experience", category: "work", kind: "experience" },
  { id: "proj-pickleball", category: "work", kind: "project", project: byId("pickleball-matchmaker") },
  { id: "piano", category: "hobbies", kind: "piano" },
  { id: "proj-rays", category: "work", kind: "project", project: byId("rays-capstone") },
  ...RESEARCH_ENTRIES,
  { id: "court", category: "hobbies", kind: "court" },
  { id: "proj-sublease", category: "work", kind: "project", project: byId("gatorsubleasing") },
  { id: "miles", category: "hobbies", kind: "miles" },
  { id: "proj-nutri", category: "work", kind: "project", project: byId("nutribuddy") },
  { id: "learning", category: "research", kind: "learning" },
  { id: "proj-health", category: "work", kind: "project", project: byId("health-buddy") },
  { id: "pokemon", category: "hobbies", kind: "pokemon" },
  { id: "proj-fpdc", category: "work", kind: "project", project: byId("uf-fpdc") },
  { id: "proj-bio", category: "work", kind: "project", project: byId("bioinformatics-project") },
  { id: "proj-alp", category: "work", kind: "project", project: byId("alp-chatbot") },
  { id: "proj-snacks", category: "work", kind: "project", project: byId("smart-snacks") },
  { id: "proj-sentiment", category: "work", kind: "project", project: byId("text-sentiment") },
];

const FILTERS: { id: DeckFilter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "work", label: "Experience & Projects" },
  { id: "research", label: "Research & Coursework" },
  { id: "hobbies", label: "Hobbies" },
];

export default function DeckPage() {
  const [filter, setFilter] = useState<DeckFilter>("all");
  const [deckOrder, setDeckOrder] = useState<DeckEntry[]>(BASE_DECK);
  const [isShuffled, setIsShuffled] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleCards = useMemo(() => {
    if (filter === "all") return deckOrder;
    return deckOrder.filter((entry) => entry.category === filter);
  }, [deckOrder, filter]);

  const shuffleDeck = () => {
    const copy = [...deckOrder];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeckOrder(copy);
    setIsShuffled(true);
  };

  const resetDeck = () => {
    setDeckOrder(BASE_DECK);
    setIsShuffled(false);
  };

  return (
    <main className="wood-deck min-h-screen pb-24">
      {/* Timber Cabin Landing Board */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-8 sm:px-8 sm:pt-12">
        <div className="wood-panel relative rounded-[6px] border-2 border-desk-border bg-desk-surface p-6 shadow-card sm:p-8">
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-1.5 w-1.5 bg-desk-border opacity-55" />
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-1.5 w-1.5 bg-desk-border opacity-55" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-1.5 w-1.5 bg-desk-border opacity-55" />
          <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-1.5 w-1.5 bg-desk-border opacity-55" />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border-2 border-desk-border bg-desk-muted sm:h-20 sm:w-20">
                <Image
                  src="/images/About.png"
                  alt="Nathan Glen"
                  fill
                  sizes="80px"
                  className="object-cover"
                  priority
                />
              </div>

              <div className="max-w-xl">
                <h1 className="font-pixel text-3xl font-bold tracking-tight text-desk-ink sm:text-4xl">
                  Nathan Glen
                </h1>
                <p className="mt-2 text-base leading-relaxed text-desk-ink-muted">
                  Hi, I&rsquo;m Nathan! I&rsquo;m a Data Science graduate from UF (&rsquo;26). I&rsquo;m currently working at Deutsche Bank as a Technical Analyst. On this site, you can see my past experiences &amp; interests in a (hopefully) interesting format!
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href="/NathanGlenResume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-accent px-3.5 py-1.5 font-pixel text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Resume
                  </a>
                  <a
                    href="https://github.com/NathanG1en"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                  <a
                    href="https://linkedin.com/in/nathan-glen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                  <a
                    href="mailto:nathanglen@ufl.edu"
                    className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                </div>
              </div>
            </div>

            <DeckPierStrip />
          </div>
        </div>
      </section>

      {/* Wooden Deck Filter Rail */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="wood-panel mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border-2 border-desk-border bg-desk-surface/95 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter deck">
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={`wood-button rounded-[4px] border-2 px-3.5 py-1.5 font-pixel text-xs font-semibold transition-colors ${active
                    ? "border-desk-border-strong bg-accent text-accent-ink"
                    : "border-desk-border bg-desk-muted text-desk-ink hover:border-desk-border-strong"
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={shuffleDeck}
              className="wood-button inline-flex items-center gap-1.5 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-1.5 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle
            </button>
            {isShuffled && (
              <button
                type="button"
                onClick={resetDeck}
                aria-label="Reset deck order"
                className="wood-button inline-flex items-center gap-1 rounded-[4px] border-2 border-desk-border bg-desk-muted px-2.5 py-1.5 font-pixel text-xs font-semibold text-desk-ink-muted transition-colors hover:text-desk-ink"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Mixed Storybook Deck */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleCards.map((entry) => {
            switch (entry.kind) {
              case "piano":
                return <PianoCard key={entry.id} />;
              case "court":
                return <CourtCard key={entry.id} />;
              case "miles":
                return <MilesCard key={entry.id} />;
              case "pokemon":
                return <PokemonWildcard key={entry.id} />;
              case "research":
                return (
                  <ResearchCard
                    key={entry.id}
                    item={entry.research}
                    id={entry.isPrimary ? "research" : `research-${entry.research.id}`}
                  />
                );
              case "experience":
                return <ExperienceCard key={entry.id} />;
              case "learning":
                return <LearningCard key={entry.id} />;
              case "project":
                return (
                  <ProjectCard
                    key={entry.id}
                    project={entry.project}
                    onSelect={setSelectedProject}
                  />
                );
            }
          })}
        </div>
      </section>

      {/* Contact section */}
      <section id="contact" className="mx-auto mt-14 max-w-6xl px-5 sm:px-8">
        <div className="grid gap-6 md:grid-cols-12 md:items-start">
          <div className="wood-panel relative rounded-[6px] border-2 border-desk-border bg-desk-surface p-6 shadow-card md:col-span-5">
            <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
            <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 bg-desk-border opacity-55" />
            <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-1.5 w-1.5 bg-desk-border opacity-55" />

            <h2 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
              Say hello
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-desk-ink-muted">
              Always happy to talk about data science, software, research, or a
              game of pickleball.
            </p>

            <div className="mt-5 space-y-2.5">
              <a
                href="mailto:nathanglen@ufl.edu"
                className="flex items-center gap-3 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3.5 py-2.5 text-sm text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
              >
                <Mail className="h-4 w-4 text-accent" />
                <span>nathanglen@ufl.edu</span>
              </a>
              <a
                href="https://linkedin.com/in/nathan-glen"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3.5 py-2.5 text-sm text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
              >
                <Linkedin className="h-4 w-4 text-accent" />
                <span>linkedin.com/in/nathan-glen</span>
              </a>
              <a
                href="https://github.com/NathanG1en"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[4px] border-2 border-desk-border bg-desk-muted px-3.5 py-2.5 text-sm text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
              >
                <Github className="h-4 w-4 text-accent" />
                <span>github.com/NathanG1en</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      {selectedProject && (
        <ProjectModal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          project={selectedProject}
        />
      )}
    </main>
  );
}
