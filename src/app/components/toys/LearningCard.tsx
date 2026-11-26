"use client";

import { useState } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import FieldCard from "../FieldCard";

const COURSE_GROUPS = [
  {
    id: "cs",
    label: "CS & Data",
    courses: [
      { code: "COP3502C", name: "Programming Fundamentals 1" },
      { code: "COP3503C", name: "Programming Fundamentals 2" },
      { code: "COP3530", name: "Data Structures & Algorithms" },
      { code: "COT3100", name: "Discrete Structures" },
      { code: "CIS4301", name: "Database Systems 1" },
      { code: "EEL3872", name: "AI Fundamentals" },
      { code: "STA3100", name: "Programming with Data" },
    ],
  },
  {
    id: "math",
    label: "Math & Stats",
    courses: [
      { code: "MAC2311–13", name: "Calculus 1–3" },
      { code: "MAS3114", name: "Computational Linear Algebra" },
      { code: "MAS4115", name: "Linear Algebra for Data Science" },
      { code: "MAD2502", name: "Computational Math" },
      { code: "STA4210", name: "Regression Analysis" },
      { code: "STA4321–22", name: "Probability & Statistical Theory" },
      { code: "STA4241", name: "Statistical Learning" },
    ],
  },
  {
    id: "econ",
    label: "Economics",
    courses: [
      { code: "ECO2023", name: "Microeconomics" },
      { code: "ECO2013", name: "Macroeconomics" },
      { code: "ECP3703", name: "Managerial Economics" },
    ],
  },
];

const CERTIFICATES = [
  { title: "Data Visualization", link: "/certs/Data_Viz.pdf" },
  { title: "PySpark Basics", link: "/certs/PySpark_Introduction.pdf" },
  { title: "RAG & LLMs", link: "/certs/LLM_Apps.pdf" },
];

export default function LearningCard() {
  const [groupId, setGroupId] = useState("cs");
  const activeGroup =
    COURSE_GROUPS.find((g) => g.id === groupId) ?? COURSE_GROUPS[0];

  return (
    <FieldCard id="learning" className="lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Coursework &amp; Certificates
          </h3>
          <p className="mt-1 text-sm text-desk-ink-muted">
            UF Data Science major &amp; Economics minor (&rsquo;26).
          </p>
        </div>

        <div className="flex rounded-[4px] border-2 border-desk-border bg-desk-muted p-0.5 font-pixel text-xs">
          {COURSE_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroupId(g.id)}
              className={`rounded-[2px] px-2.5 py-0.5 font-semibold transition-colors ${
                groupId === g.id
                  ? "bg-desk-surface text-desk-ink shadow-sm"
                  : "text-desk-ink-muted hover:text-desk-ink"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-12">
        <ul className="grid gap-2 rounded-[4px] border-2 border-desk-border bg-desk-muted p-3.5 sm:grid-cols-2 md:col-span-8">
          {activeGroup.courses.map((course) => (
            <li key={course.code} className="flex items-baseline gap-2 text-xs">
              <span className="shrink-0 font-mono font-semibold text-accent">
                {course.code}
              </span>
              <span className="text-desk-ink">{course.name}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col justify-between gap-2 md:col-span-4">
          {CERTIFICATES.map((cert) => (
            <a
              key={cert.title}
              href={cert.link}
              target="_blank"
              rel="noopener noreferrer"
              className="wood-button flex items-center justify-between rounded-[4px] border-2 border-desk-border bg-desk-muted px-3 py-2 font-pixel text-xs font-semibold text-desk-ink transition-colors hover:border-desk-border-strong hover:text-accent"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-accent" />
                {cert.title}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-desk-ink-muted" />
            </a>
          ))}
        </div>
      </div>
    </FieldCard>
  );
}
