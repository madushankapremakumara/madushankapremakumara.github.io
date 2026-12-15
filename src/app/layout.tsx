import type { Metadata, Viewport } from "next";
import { Cinzel, JetBrains_Mono, Spectral } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const spectral = Spectral({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://madushankapremakumara.github.io"),
  title: "Madushanka Premakumara — Software Developer",
  description:
    "The portfolio of Madushanka Premakumara, software developer. A first-person walk through a torch-lit castle, where every chamber holds a project.",
  openGraph: {
    title: "Madushanka Premakumara — Software Developer",
    description:
      "A first-person walk through a torch-lit castle, where every chamber holds a project.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0f",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${spectral.variable} ${jetBrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}