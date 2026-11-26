"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import Image from "next/image";
import { ExternalLink, FileText, Github, X } from "lucide-react";
import type { ProjectItem } from "@/data/projects";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectItem;
}

export default function ProjectModal({
  isOpen,
  onClose,
  project,
}: ProjectModalProps) {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95 translate-y-2"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100 translate-y-0"
              leaveTo="opacity-0 scale-95 translate-y-2"
            >
              <Dialog.Panel className="w-full max-w-xl transform overflow-hidden rounded-2xl border border-desk-border bg-desk-surface p-6 text-left align-middle shadow-2xl transition-all">
                <div className="flex items-start justify-between gap-4">
                  <Dialog.Title className="text-xl font-semibold tracking-tight text-desk-ink">
                    {project.title}
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-desk-border bg-desk-muted text-desk-ink-muted transition-colors hover:text-desk-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {project.image && (
                  <div className="relative mt-4 h-60 w-full overflow-hidden rounded-xl border border-desk-border bg-desk-muted">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(min-width: 640px) 540px, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}

                <p className="mt-4 text-sm leading-relaxed text-desk-ink-muted">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-desk-muted px-2.5 py-1 font-mono text-xs text-desk-ink-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {(project.liveUrl || project.link || project.pdf) && (
                  <div className="mt-6 flex flex-wrap gap-2.5 border-t border-desk-border pt-4">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live site
                      </a>
                    )}
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-desk-border bg-desk-muted px-4 py-2 text-sm font-medium text-desk-ink transition-colors hover:border-desk-border-strong"
                      >
                        <Github className="h-3.5 w-3.5" />
                        Source code
                      </a>
                    )}
                    {project.pdf && (
                      <a
                        href={project.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-desk-border bg-desk-muted px-4 py-2 text-sm font-medium text-desk-ink transition-colors hover:border-desk-border-strong"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View PDF
                      </a>
                    )}
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
