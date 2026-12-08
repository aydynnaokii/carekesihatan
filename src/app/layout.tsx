import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/lang-context";
import AppHeader from "@/components/AppHeader";
import NavBar from "@/components/NavBar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-dose",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareKesihatan — Faham Label Ubat Klinik",
  description:
    "Decode Klinik Kesihatan medicine labels (BD, TDS, OM, AC, PC) into clear BM + English instructions with voice playback, a daily checklist, WhatsApp caregiver summary, and a printable clinic card.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5, // allow zoom for low vision
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" className={`${jakarta.variable} ${mono.variable}`}>
      <body>
        <LangProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col">
            <AppHeader />
            <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
            <NavBar />
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
