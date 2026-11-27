import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Header from "@/app/components/Header";
import { ThemeProvider } from "@/app/components/ThemeProvider";
import { ensureLocalStorageShim } from "@/lib/safeStorage";

ensureLocalStorageShim();

export const metadata: Metadata = {
  title: "Nathan Glen",
  description:
    "Data Science & Economics at UF. Bioinformatics research, software, and a few things outside of work.",
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('portfolio-theme');
    var d = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) document.documentElement.classList.add('dark');
    var a = localStorage.getItem('portfolio-accent');
    document.documentElement.setAttribute('data-accent', a === 'clay' ? 'clay' : 'forest');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-desk-bg text-desk-ink font-sans antialiased">
        <ThemeProvider>
          <Header />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}