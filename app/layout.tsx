/**
 * Layout raíz de NEXUS_WRITE.
 *
 * Carga las fuentes Geist (sans) y Geist Mono, configura metadata
 * para PWA (manifest, Apple Web App), y renderiza el Service Worker
 * Registration antes de los children.
 *
 * Nota: Este es un Server Component (no lleva 'use client').
 * Los metadatos y viewport se exportan como constantes estáticas.
 */

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { RegistroServiceWorker } from "./components/RegistroServiceWorker";
import "./globals.css";

/** Fuente sans-serif principal (Geist). */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** Fuente monoespaciada (Geist Mono). */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Metadata HTML para la aplicación (SEO + PWA). */
export const metadata: Metadata = {
  title: "NEXUS_WRITE",
  description: "Asistente de escritura soberano — análisis lingüístico local sin envío de datos",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NEXUS",
  },
};

export const viewport: Viewport = {
  themeColor: "#16a34a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RegistroServiceWorker />
        {children}
      </body>
    </html>
  );
}

