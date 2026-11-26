"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import FieldCard from "./FieldCard";
import type { ProjectItem } from "@/data/projects";

interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  return (
    <FieldCard
      onClick={() => onSelect(project)}
      interactiveLabel={`Open details for ${project.title}`}
    >
      {project.image && (
        <div className="relative mb-4 h-40 w-full overflow-hidden rounded-[4px] border-2 border-desk-border bg-desk-muted">
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
          {project.title}
        </h3>
        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-desk-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>

      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-desk-ink-muted">
        {project.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5 border-t-2 border-desk-border/50 pt-3">
        {project.tech.slice(0, 3).map((item) => (
          <span
            key={item}
            className="rounded-[3px] border border-desk-border/70 bg-desk-muted px-2 py-0.5 font-mono text-[11px] text-desk-ink-muted"
          >
            {item}
          </span>
        ))}
        {project.tech.length > 3 && (
          <span className="px-1.5 py-0.5 font-mono text-[11px] text-desk-ink-muted">
            +{project.tech.length - 3}
          </span>
        )}
      </div>
    </FieldCard>
  );
}
