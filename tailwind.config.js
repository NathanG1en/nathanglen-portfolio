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
        pixel: ['"Pixelify Sans"', "var(--font-geist-sans)", "system-ui", "sans-serif"],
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
        wood: {
          DEFAULT: "var(--wood)",
          dark: "var(--wood-dark)",
          light: "var(--wood-light)",
        },
        lantern: "var(--lantern)",
      },
      boxShadow: {
        card: "0 4px 0 rgba(58, 33, 14, 0.26), 0 12px 24px -12px rgba(28, 16, 8, 0.22)",
        "card-hover":
          "0 6px 0 rgba(58, 33, 14, 0.34), 0 18px 30px -12px rgba(28, 16, 8, 0.32)",
      },
    },
  },
  plugins: [],
};
