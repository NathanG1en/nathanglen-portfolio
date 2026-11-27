export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tech: string[];
  image?: string;
  link?: string;
  liveUrl?: string;
  pdf?: string;
  featured?: boolean;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "pickleball-matchmaker",
    title: "Pickleball Matchmaker",
    description:
      "I've recently gotten really in to pickleball. I wanted a way to speed up what happens in-between my friend group's games: choosing teams & who plays against who. So, my coworker and I created a PWA that handles balanced match creation, elo-tracking, & other facets of the game! \n (still looking for a good name...)",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Simulated Annealing", "Elo"],
    link: "https://github.com/NathanG1en/Pickleball-Matcher",
    liveUrl: "https://db-pickleball.netlify.app/",
    image: "/images/pickleball_matchmaker.png",
    featured: true,
  },
  {
    id: "rays-capstone",
    title: "Tampa Bay Rays Capstone",
    description:
      "End-to-end project using XGBoost to predict strikeouts, paired with a Streamlit app and SHAP visualizations for interpretability.",
    tech: ["Python", "XGBoost", "SHAP", "EDA"],
    link: "https://github.com/NathanG1en/baseball-research",
    image: "/images/baseball_presentation.png",
    pdf: "/BaseballPresentation.pdf",
    featured: true,
  },
  {
    id: "gatorsubleasing",
    title: "GatorSubleasing",
    description:
      "Full-stack platform for UF students to find and sublease apartments, built with Next.js, Supabase, and Tailwind.",
    tech: ["Next.js", "Supabase", "Tailwind"],
    liveUrl: "https://www.gatorsubleasing.com/",
    image: "/images/swamp_subleasing.png",
    featured: true,
  },
  {
    id: "nutribuddy",
    title: "NutriBuddy Label Maker",
    description:
      "AI-assisted nutrition label generator pulling from the USDA database using fuzzy matching and a BERT language model.",
    tech: ["Python", "BERT", "Pillow", "USDA API"],
    link: "https://github.com/NathanG1en/NutriBuddy",
    image: "/images/nutrition-label.png",
  },
  {
    id: "uf-fpdc",
    title: "UF Food Product Development",
    description:
      "Website for UF's Food Product Development program showcasing research, coursework, and student projects.",
    tech: ["React", "Node.js", "MongoDB"],
    liveUrl: "https://www.uf-fpdc.org/",
    image: "/images/fpdc-website.png",
  },
  {
    id: "health-buddy",
    title: "Health Buddy",
    description:
      "One of my first projects posted to github! I Matched songs from the Spotify API to a user's heart rate using regression modeling in Python.",
    tech: ["Python", "Spotify API", "Regression"],
    link: "https://github.com/NathanG1en/apple_health",
    image: "/images/health_buddy_v4.png",
  },
  {
    id: "bioinformatics-project",
    title: "Mouse Lung Cancer DEA",
    description:
      "Analyzed mouse lung cancer data from refine.bio to study smoke exposure effects using DESeq2 and R.",
    tech: ["R", "Bioinformatics", "DESeq2"],
    image: "/images/bioinformatics_presentation.png",
    pdf: "/BioinformaticsPresentation.pdf",
  },
  {
    id: "alp-chatbot",
    title: "UF ALP RAG Chatbot",
    description:
      "Retrieval-augmented chatbot for housing and conservation research built with LangChain, PyPDF2, and Streamlit.",
    tech: ["LangChain", "Streamlit", "RAG"],
    image: "/images/ResearchPoster.jpg",
  },
  {
    id: "smart-snacks",
    title: "Smart-Snacks Compliance",
    description:
      "Streamlit web app generating USDA-compliant nutrition labels via the Edamam API.",
    tech: ["Streamlit", "Python", "API"],
    link: "https://github.com/NathanG1en/Food",
    image: "/images/smart_snacks_pixel_v3.png",
  },
  {
    id: "text-sentiment",
    title: "Text Sentiment Analyzer",
    description:
      "Compared multiple classification models on restaurant Google reviews for a Linear Algebra course.",
    tech: ["NLP", "Scikit-learn", "Linear Algebra"],
    pdf: "/RestaurantReviews.pdf",
    image: "/images/text_sentiment.png",
  },
];
