export interface ResearchItem {
  id: string;
  title: string;
  lab: string;
  period: string;
  journal?: string;
  authors?: string;
  summary: string;
  details?: string[];
  tags?: string[];
  link?: string;
  linkLabel?: string;
  image?: string;
  imageAlt?: string;
}

/**
 * Add new papers or research projects here — each entry automatically
 * renders as a modular card in the Deck under "Research & Coursework".
 */
export const RESEARCH_ITEMS: ResearchItem[] = [
  {
    id: "canine-comparative-oncology",
    title: "Leveraging dog models to uncover human cancer insights",
    lab: "Graim Bioinformatics Lab · UF CISE",
    period: "Jan 2025 – Jun 2026",
    journal: "BMC Cancer (2026)",
    authors:
      "G. Daluwatumulle, L. A. Smith, N. Glen, J.-H. Lee, N. D. Seligson, J. A. Cahill, K. Graim",
    summary:
      "Published in BMC Cancer: a cross-species transcriptomic analysis spanning 11 tumor types evaluating how closely spontaneous canine tumors mirror adult and pediatric human cancers at a molecular level.",
    details: [
      "Found that canine tumors broadly serve as strong molecular models for many adult human cancers—outperforming alignment with pediatric cancers—while highlighting gliomas and sarcomas as key exceptions where model suitability must be assessed per tumor type.",
      "Contributed to ETL oncology data pipelines on UF high-performance computing (HPC) clusters, statistical A/B and non-parametric hypothesis testing, and comparative gene-expression evaluation.",
    ],
    tags: ["BMC Cancer", "Comparative Oncology", "Bioinformatics", "HPC", "Python", "R"],
    link: "https://link.springer.com/article/10.1186/s12885-026-16813-6",
    linkLabel: "Read paper",
    image: "/images/Cancers.png",
    imageAlt: "Comparative oncology research diagram",
  },
];
