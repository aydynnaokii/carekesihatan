"use client";

import Link from "next/link";
import { Pill } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import type { Lang } from "@/lib/phrases";

export default function AppHeader() {
  const { lang, setLang } = useLang();

  const seg = (l: Lang, label: string) => (
    <button
      type="button"
      onClick={() => setLang(l)}
      aria-pressed={lang === l}
      className={`min-h-10 rounded-full px-4 text-sm font-bold transition-colors ${
        lang === l ? "bg-teal-700 text-white shadow-sm" : "text-teal-800 hover:bg-teal-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="no-print sticky top-0 z-10 border-b border-slate-200/80 bg-[#F5F7F6]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-200">
          <span
            aria-hidden
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 shadow-sm"
          >
            <Pill className="h-6 w-6 text-white" strokeWidth={2.2} />
          </span>
          <span>
            <span className="block text-xl font-extrabold leading-tight text-teal-900">
              CareKesihatan
            </span>
            <span className="block text-xs font-semibold text-slate-500">
              {lang === "ms" ? "Pembantu Ubat Klinik" : "Clinic Medicine Assistant"}
            </span>
          </span>
        </Link>
        <div
          role="group"
          aria-label="Bahasa / Language"
          className="flex items-center gap-1 rounded-full border border-teal-200 bg-white p-1 shadow-sm"
        >
          {seg("ms", "BM")}
          <span aria-hidden className="text-xs font-bold text-teal-300">
            |
          </span>
          {seg("en", "EN")}
        </div>
      </div>
    </header>
  );
}
