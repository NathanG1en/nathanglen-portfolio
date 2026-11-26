/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        desk: {
          bg: "var(--bg)",
          surface: "var(--surface)",
          muted: "var(--surface-muted)",
          border: "var(--border)",
          "border-strong": "var(--border-strong)",
          ink: "var(--ink)",
          "ink-muted": "var(--ink-muted)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          soft: "var(--accent-soft)",
          ink: "var(--accent-ink)",
        },
        forest: {
          DEFAULT: "var(--forest)",
          soft: "var(--forest-soft)",
        },
        clay: {
          DEFAULT: "var(--clay)",
          soft: "var(--clay-soft)",
        },
        river: {
          DEFAULT: "var(--river)",
          soft: "var(--river-soft)",
        },
        wood: "var(--wood)",
        lantern: "var(--lantern)",
      },
      boxShadow: {
        card: "0 2px 0 rgba(56, 44, 28, 0.10), 0 10px 24px -14px rgba(31, 36, 28, 0.14)",
        "card-hover":
          "0 4px 0 rgba(56, 44, 28, 0.14), 0 18px 34px -14px rgba(31, 36, 28, 0.22)",
      },
    },
  },
  plugins: [],
};
