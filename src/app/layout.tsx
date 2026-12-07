import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Toaster } from "@/frontend/components/ui/sonner";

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
  title: {
    default: "Pruebas · Gabinete Psicopedagógico",
    template: "%s · Gabinete Psicopedagógico",
  },
  description:
    "Banco de pruebas del Gabinete Psicopedagógico de la Carrera de Ciencias de la Educación (UMSS)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-dvh bg-background">
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
