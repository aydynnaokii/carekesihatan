"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Pill, ArrowRight, FileText } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import DemoModeButton from "@/components/DemoModeButton";
import { SlotIcons, FoodTimingIcon } from "@/components/SlotIcons";

const SAMPLE_LABEL = "Metformin 500mg BD PC";

function greetingForHour(hour: number): { ms: string; en: string } {
  if (hour < 12) return { ms: "Selamat pagi", en: "Good morning" };
  if (hour < 18) return { ms: "Selamat tengah hari", en: "Good afternoon" };
  return { ms: "Selamat petang", en: "Good evening" };
}

export default function HomePage() {
  const { tr, lang } = useLang();
  // Defer clock-based greeting until mount so SSR (UTC) and client (MYT) match cleanly.
  const [greeting, setGreeting] = useState<{ ms: string; en: string }>({
    ms: "Selamat datang",
    en: "Welcome",
  });

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  return (
    <div className="flex flex-col gap-5">
      {/* Calm greeting */}
      <section className="pt-1">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-900">
          {greeting[lang]}
        </h1>
        <p className="mt-1 text-lg font-medium text-slate-500">{tr("tagline")}</p>
      </section>

      {/* Primary quick action: check a medicine label */}
      <Link href="/decode" className="card group block border-teal-200/80 bg-teal-50/60">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-700 shadow-sm"
          >
            <Search className="h-7 w-7 text-white" strokeWidth={2.2} />
          </span>
          <div className="flex-1">
            <h2 className="text-xl font-extrabold text-teal-900">{tr("navDecode")}</h2>
            <p className="mt-1 text-base font-medium text-slate-600">{tr("decodeIntro")}</p>
          </div>
          <ArrowRight
            className="h-6 w-6 shrink-0 text-teal-600 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </div>
      </Link>

      {/* Sampul Ubat Klinik preview: shorthand -> plain instructions */}
      <section className="card">
        <div className="flex items-center gap-3">
          <Pill className="h-5 w-5 text-teal-700" aria-hidden />
          <h2 className="text-base font-extrabold uppercase tracking-wide text-slate-500">
            {lang === "ms" ? "Contoh: Sampul Ubat Klinik" : "Example: Clinic Medicine Pack"}
          </h2>
        </div>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="dose-code text-lg font-bold text-slate-700">{SAMPLE_LABEL}</p>
        </div>
        <div className="mt-3 flex items-center justify-center">
          <ArrowRight className="h-5 w-5 text-teal-600" aria-hidden />
        </div>
        <div className="mt-3 rounded-xl border border-teal-100 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            <SlotIcons slots={["pagi", "malam"]} size="sm" lang={lang} />
            <FoodTimingIcon timing="pc" />
          </div>
          <p className="mt-3 text-xl font-bold leading-snug text-slate-900">
            {lang === "ms"
              ? "Ambil ubat ini pagi dan malam — selepas makan."
              : "Take this medicine morning and night — after food."}
          </p>
        </div>
      </section>

      {/* Demo card */}
      <section className="card">
        <h2 className="text-lg font-extrabold text-slate-800">{tr("demoMode")}</h2>
        <p className="mt-1 text-base font-medium text-slate-600">
          {lang === "ms"
            ? "Cuba dengan 4 sampel label ubat klinik — Metformin, Amlodipine, Simvastatin, Amoxicillin."
            : "Try with 4 sample clinic labels — Metformin, Amlodipine, Simvastatin, Amoxicillin."}
        </p>
        <div className="mt-4">
          <DemoModeButton />
        </div>
      </section>

      {/* Secondary links */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/jadual" className="card flex flex-col gap-2 hover:bg-slate-50">
          <FileText className="h-6 w-6 text-teal-700" aria-hidden />
          <span className="text-base font-bold text-slate-800">{tr("navJadual")}</span>
        </Link>
        <Link href="/kad" className="card flex flex-col gap-2 hover:bg-slate-50">
          <Pill className="h-6 w-6 text-teal-700" aria-hidden />
          <span className="text-base font-bold text-slate-800">{tr("navKad")}</span>
        </Link>
      </div>

      <p className="text-center text-sm font-medium text-slate-400">{tr("disclaimer")}</p>
    </div>
  );
}
