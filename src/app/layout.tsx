import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/lang-context";
import NavBar from "@/components/NavBar";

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
    <html lang="ms">
      <body>
        <LangProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col">
            <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
            <NavBar />
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
