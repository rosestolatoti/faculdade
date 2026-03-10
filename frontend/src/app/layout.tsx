import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Study Hub — Plataforma Educacional com IA",
  description:
    "Importe PDFs e videos do YouTube, gere resumos, flashcards e podcasts com Inteligencia Artificial. Visualize seu conhecimento em grafos 3D interativos.",
  keywords: ["IA", "Machine Learning", "Estudo", "Flashcards", "Podcast", "Educacao"],
  authors: [{ name: "AI Study Hub" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
