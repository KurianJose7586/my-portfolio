import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono, Caveat } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  preload: false, // the old pages' face; the home page never asks for it
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  preload: false, // same: only the old pages use it
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kurianjose.me"),
  title: "Kurian Jose — AI Engineer",
  description: "Kurian Jose builds AI that works off the laptop: smart glasses for field inspection, an office app, and research in retrieval, speech and legal tech.",
  keywords: ["Kurian Jose", "AI Engineer", "Smart Glasses", "Huzuri", "RAG", "Galgotias University"],
  authors: [{ name: "Kurian Jose" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Kurian Jose — AI Engineer",
    description: "Kurian Jose builds AI that works off the laptop: smart glasses for field inspection, an office app, and research in retrieval, speech and legal tech.",
    siteName: "Kurian Jose Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kurian Jose — AI Engineer",
    description: "Kurian Jose builds AI that works off the laptop: smart glasses for field inspection, an office app, and research in retrieval, speech and legal tech.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${spaceMono.variable} ${caveat.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}

