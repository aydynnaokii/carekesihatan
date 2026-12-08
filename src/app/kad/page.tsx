"use client";

import { useEffect, useState } from "react";
import { Printer, IdCard } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import { loadSchedules, loadPref, savePref } from "@/lib/store";
import type { MedSchedule } from "@/lib/types";

export default function KadPage() {
  const { tr, lang } = useLang();
  const [meds, setMeds] = useState<MedSchedule[]>([]);
  const [patientName, setPatientName] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setMeds(loadSchedules());
    setPatientName(loadPref("patient"));
    setHydrated(true);
  }, []);

  const today = new Date().toLocaleDateString(lang === "ms" ? "ms-MY" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (!hydrated) return <p className="text-lg font-bold text-slate-400">…</p>;

  return (
    <div className="flex flex-col gap-5">
      <header className="no-print">
        <h1 className="text-2xl font-extrabold text-slate-900">{tr("kadTitle")}</h1>
        <p className="mt-1 text-base font-medium text-slate-500">{tr("kadIntro")}</p>
      </header>

      <section className="no-print card">
        <label htmlFor="patient" className="text-lg font-bold text-slate-800">
          {tr("kadPatient")}
        </label>
        <input
          id="patient"
          className="input-lg mt-2"
          value={patientName}
          onChange={(e) => {
            setPatientName(e.target.value);
            savePref("patient", e.target.value);
          }}
          placeholder={lang === "ms" ? "Nama anda" : "Your name"}
        />
        <div className="mt-4">
          <button type="button" onClick={() => window.print()} className="btn-primary">
            <Printer className="h-6 w-6" strokeWidth={2.2} aria-hidden />
            {tr("printBtn")}
          </button>
        </div>
      </section>

      {/* Printable one-page card */}
      <section className="print-card card">
        <div className="flex items-center gap-3 border-b-2 border-teal-700 pb-3">
          <IdCard className="h-8 w-8 text-teal-700" aria-hidden />
          <div>
            <h2 className="text-xl font-extrabold text-teal-800">{tr("kadTitle")}</h2>
            <p className="text-xs font-semibold text-slate-500">CareKesihatan</p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold text-slate-700">
          <div>
            <dt className="text-slate-400">{tr("kadPatient")}:</dt>
            <dd className="text-lg font-bold">{patientName || "—"}</dd>
          </div>
          <div>
            <dt className="text-slate-400">{tr("kadDate")}:</dt>
            <dd className="text-lg font-bold">{today}</dd>
          </div>
        </dl>

        {meds.length === 0 ? (
          <p className="mt-4 text-base font-semibold text-slate-300">{tr("emptySchedule")}</p>
        ) : (
          <table className="mt-4 w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-300 text-xs uppercase text-slate-400">
                <th className="py-2 pr-2">{lang === "ms" ? "Ubat" : "Medicine"}</th>
                <th className="py-2 pr-2">Label</th>
                <th className="py-2">{lang === "ms" ? "Arahan" : "Instructions"}</th>
              </tr>
            </thead>
            <tbody>
              {meds.map((med) => (
                <tr key={med.id} className="border-b border-slate-200 align-top">
                  <td className="py-2 pr-2 text-sm font-extrabold text-slate-900">
                    {med.name} {med.dose}
                  </td>
                  <td className="dose-code py-2 pr-2 text-xs font-bold text-slate-600">
                    {med.rawLabel}
                  </td>
                  <td className="py-2 text-sm font-semibold text-slate-800">
                    <span className="block">
                      {slotText(med.slots, lang)}
                      {med.foodTiming !== "neutral" && <> — {foodText(med.foodTiming, lang)}</>}
                    </span>
                    {med.warnings.length > 0 && (
                      <span className="mt-1 block text-xs font-bold text-[#92400E]">
                        {med.warnings
                          .map((w) => (lang === "ms" ? w.titleMs : w.titleEn))
                          .join(" • ")}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="mt-4 border-t border-slate-200 pt-3 text-xs font-semibold text-slate-500">
          {tr("kadFooter")}
        </p>
      </section>

      <p className="no-print text-center text-sm font-medium text-slate-400">
        {tr("disclaimer")}
      </p>
    </div>
  );
}

function slotText(slots: string[], lang: "ms" | "en"): string {
  const names: Record<string, { ms: string; en: string }> = {
    pagi: { ms: "Pagi", en: "Morning" },
    tengahari: { ms: "Tengah hari", en: "Noon" },
    malam: { ms: "Malam", en: "Night" },
  };
  return slots.map((s) => names[s][lang]).join(", ");
}

function foodText(timing: "ac" | "pc" | "neutral", lang: "ms" | "en"): string {
  if (timing === "ac") return lang === "ms" ? "sebelum makan" : "before food";
  if (timing === "pc") return lang === "ms" ? "selepas makan" : "after food";
  return "";
}
