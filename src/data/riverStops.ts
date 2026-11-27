export type StopObjectKind =
  | "compass"
  | "piano"
  | "helix"
  | "baseball"
  | "ball"
  | "trail";

export interface RiverStop {
  id: string;
  index: number;
  t: number; // position along river spline (0..1)
  bank: "left" | "right";
  label: string;
  title: string;
  subtitle: string;
  body: string;
  objectKind: StopObjectKind;
  objectHint: string;
  links?: { label: string; href: string; external?: boolean }[];
}

export const RIVER_STOPS: RiverStop[] = [
  {
    id: "headwaters",
    index: 1,
    t: 0.08,
    bank: "left",
    label: "Headwaters",
    title: "Nathan Glen",
    subtitle: "Technical Analyst @ Deutsche Bank · UF ’26",
    body: "Welcome downstream. Currently working as a Technical Analyst at Deutsche Bank (previously Data & Analytics Intern at Universal Music Group). Scroll, use arrow keys, or click stops along the banks to drift past what I'm building and doing off the clock.",
    objectKind: "compass",
    objectHint: "Drag to spin the brass river compass",
    links: [
      { label: "Resume (PDF)", href: "/NathanGlenResume.pdf", external: true },
      { label: "GitHub", href: "https://github.com/NathanG1en", external: true },
      { label: "LinkedIn", href: "https://linkedin.com/in/nathan-glen", external: true },
    ],
  },
  {
    id: "gazebo",
    index: 2,
    t: 0.25,
    bank: "right",
    label: "Piano Gazebo",
    title: "Learning Piano",
    subtitle: "Beginner · practicing \"A Thousand Miles\"",
    body: "Still early on in learning piano—mostly figuring out chords and working through Vanessa Carlton's \"A Thousand Miles\" bit by bit.",
    objectKind: "piano",
    objectHint: "Click the 3D keys directly or press Play Riff",
  },
  {
    id: "conservatory",
    index: 3,
    t: 0.43,
    bank: "left",
    label: "Graim Lab",
    title: "Comparative Oncology Research",
    subtitle: "Graim Lab · UF CISE · BMC Cancer (2026)",
    body: "Co-authored a BMC Cancer study with Dr. Kiley Graim analyzing 11 tumor types across canine and human cancers to evaluate how closely dog models mirror human oncology.",
    objectKind: "helix",
    objectHint: "Drag the 3D helix to inspect · click to pulse",
    links: [
      {
        label: "Read paper (BMC Cancer)",
        href: "https://link.springer.com/article/10.1186/s12885-026-16813-6",
        external: true,
      },
      { label: "Research notes", href: "/deck#research" },
    ],
  },
  {
    id: "mound",
    index: 4,
    t: 0.61,
    bank: "right",
    label: "Project Wharf",
    title: "Things I've Built",
    subtitle: "Pickleball Matchmaker · Rays Capstone · GatorSubleasing",
    body: "From building a full-stack Pickleball Matchmaker PWA with simulated annealing & adaptive Elo to predicting MLB strikeouts with XGBoost & SHAP and shipping Next.js student housing tools.",
    objectKind: "baseball",
    objectHint: "Flick or click the 3D baseball to spin it",
    links: [
      {
        label: "Pickleball Matchmaker",
        href: "https://github.com/NathanG1en/Pickleball-Matcher",
        external: true,
      },
      {
        label: "Rays Capstone",
        href: "https://github.com/NathanG1en/baseball-research",
        external: true,
      },
      {
        label: "GatorSubleasing",
        href: "https://www.gatorsubleasing.com/",
        external: true,
      },
    ],
  },
  {
    id: "courts",
    index: 5,
    t: 0.78,
    bank: "left",
    label: "Riverside Courts",
    title: "Pickleball & Basketball",
    subtitle: "Off-clock",
    body: "When I'm away from my laptop, I'm usually playing pickleball or pickup basketball.",
    objectKind: "ball",
    objectHint: "Click the 3D ball to bounce it · toggle sport below",
  },
  {
    id: "meadow",
    index: 6,
    t: 0.93,
    bank: "right",
    label: "Trailhead",
    title: "Walking, Learning & Beyond",
    subtitle: "Coursework · Outdoors · Wildcard",
    body: "Long walks, runs, university coursework across stats/CS/econ, and a small nod to a favorite childhood team.",
    objectKind: "trail",
    objectHint: "Drag the 3D trail marker to spin",
    links: [
      { label: "Coursework", href: "/deck#learning" },
      { label: "Get in touch", href: "/deck#contact" },
    ],
  },
];
