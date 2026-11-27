import FieldCard from "./FieldCard";

interface RoleEntry {
  company: string;
  role: string;
  period: string;
  location: string;
  current?: boolean;
  summary: string;
  tags: string[];
}

const EXPERIENCE_ROLES: RoleEntry[] = [
  {
    company: "Deutsche Bank",
    role: "Technical Analyst",
    period: "Jul 2026 – Present",
    location: "Cary, NC",
    current: true,
    summary:
      "Analyzed GCP cloud resource costs, updated API response ingestion to align with EOD test automation, and built Jakarta Mail/SMTP retry monitoring that reduced incident detection time by 50%.",
    tags: ["Java", "Jakarta Mail", "GCP", "APIs"],
  },
  {
    company: "Universal Music Group",
    role: "Data & Analytics Intern",
    period: "Jun 2025 – Aug 2025",
    location: "Miami, FL",
    summary:
      "Delivered 10+ weekly dashboards across marketing, A&R, and finance using SQL, BigQuery, Python, and MicroStrategy, and engineered automated GCP workflows reducing reporting time by 90%+.",
    tags: ["SQL", "BigQuery", "Python", "GCP", "MicroStrategy"],
  },
  {
    company: "Graim Bioinformatics Lab · UF",
    role: "Undergraduate Research Assistant",
    period: "Jan 2025 – Jun 2026",
    location: "Gainesville, FL",
    summary:
      "Evaluated canine cancer models for human oncology translation on HPC clusters, managing ETL pipelines and t-test statistical workflows.",
    tags: ["Python", "R", "HPC", "ETL"],
  },
  {
    company: "UF Food Product Development Club",
    role: "President & Analyst",
    period: "May 2023 – May 2026",
    location: "Gainesville, FL",
    summary:
      "Led club operations and competitions while building a USDA-compliant nutrition label tool (-67% creation time) and market analytics.",
    tags: ["Leadership", "Python", "Stata"],
  },
];

export default function ExperienceCard() {
  return (
    <FieldCard id="experience" className="lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-pixel text-xl font-bold tracking-tight text-desk-ink">
            Experience
          </h3>
          <p className="mt-1 text-xs text-desk-ink-muted">
            Roles across engineering, analytics, and bioinformatics research.
          </p>
        </div>
        <a
          href="/NathanGlenResume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="font-pixel text-xs font-semibold text-accent underline-offset-4 hover:underline"
        >
          Full Resume &rarr;
        </a>
      </div>

      <div className="mt-4 divide-y-2 divide-desk-border/50">
        {EXPERIENCE_ROLES.map((item) => (
          <div key={`${item.company}-${item.role}`} className="py-3.5 first:pt-1 last:pb-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-sm font-bold text-desk-ink">
                  {item.role}
                </span>
                <span className="text-xs font-medium text-desk-ink-muted">
                  @ {item.company}
                </span>
                {item.current && (
                  <span className="rounded-[2px] border border-desk-border bg-accent/15 px-1.5 py-0.5 font-pixel text-[10px] font-bold text-accent">
                    Current
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-desk-ink-muted">
                {item.period} · {item.location}
              </span>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-desk-ink-muted">
              {item.summary}
            </p>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[2px] border border-desk-border bg-desk-muted px-2 py-0.5 font-pixel text-[10px] text-desk-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </FieldCard>
  );
}
