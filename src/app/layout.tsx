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
  title: "Ciclo Ol\u00edmpico \u2014 Prepara\u00e7\u00e3o para Olimp\u00edadas Cient\u00edficas com IA",
  description:
    "Plataforma gratuita que usa intelig\u00eancia artificial para preparar estudantes de escolas p\u00fablicas para olimp\u00edadas cient\u00edficas como OBMEP, OBFEP e OBA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
