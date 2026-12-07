"use client";

import Link from "next/link";
import { useLang } from "@/lib/lang-context";
import DemoModeButton from "@/components/DemoModeButton";
import ReadAloudButton from "@/components/ReadAloudButton";

export default function HomePage() {
  const { tr } = useLang();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-4xl font-black tracking-tight text-blue-800">{tr("appName")}</h1>
        <p className="mt-2 text-xl font-semibold text-slate-600">{tr("tagline")}</p>
      </header>

      <ReadAloudButton
        textMs={`${tr("bigProblem")} ${tr("bigSolution")}`}
        textEn={`${tr("bigProblem")} ${tr("bigSolution")}`}
      />

      <section className="card">
        <h2 className="text-2xl font-bold text-slate-900">{tr("bigProblem")}</h2>
        <p className="mt-3 text-xl leading-relaxed text-slate-800">{tr("bigSolution")}</p>
      </section>

      <section className="card">
        <ul className="space-y-4 text-xl font-semibold text-slate-800">
          <li className="flex items-center gap-3">
            <span aria-hidden className="text-3xl">
              1️⃣
            </span>
            {tr("step1")}
          </li>
          <li className="flex items-center gap-3">
            <span aria-hidden className="text-3xl">
              2️⃣
            </span>
            {tr("step2")}
          </li>
          <li className="flex items-center gap-3">
            <span aria-hidden className="text-3xl">
              3️⃣
            </span>
            {tr("step3")}
          </li>
        </ul>
        <div className="mt-5">
          <Link href="/decode" className="btn-primary block text-center">
            <span aria-hidden className="mr-2">
              🔍
            </span>
            {tr("navDecode")}
          </Link>
        </div>
      </section>

      <section className="card border-blue-300 bg-blue-50">
        <h2 className="text-2xl font-bold text-blue-900">{tr("demoMode")}</h2>
        <p className="mt-2 text-lg text-slate-700">
          {tr("demoModeLong")} — Metformin, Amlodipine, Simvastatin, Amoxicillin.
        </p>
        <div className="mt-4">
          <DemoModeButton />
        </div>
      </section>

      <p className="text-center text-sm font-semibold text-slate-500">{tr("disclaimer")}</p>
    </div>
  );
}
