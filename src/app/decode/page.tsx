"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Save, AlertTriangle, Lightbulb, CircleCheck } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import { decodeLabel, instructionsFor, FREQ_CODES, FOOD_CODES } from "@/lib/decoder";
import { SAMPLE_MEDS } from "@/lib/samples";
import { addSchedule } from "@/lib/store";
import type { DecodeResult } from "@/lib/types";
import { SlotIcons, FoodTimingIcon } from "@/components/SlotIcons";
import ReadAloudButton from "@/components/ReadAloudButton";

/** Tap-to-append codes so users don't have to memorize shorthand. */
const QUICK_CODES = ["OM", "ON", "BD", "TDS", "AC", "PC"] as const;

export default function DecodePage() {
  const { tr, lang } = useLang();
  const router = useRouter();
  const [raw, setRaw] = useState("");
  const [result, setResult] = useState<DecodeResult | null>(null);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const appendCode = (code: string) => {
    const next = raw ? `${raw.trim()} ${code}` : code;
    setRaw(next);
    handleDecode(next);
  };

  const appendFoodCode = (code: string) => {
    const next = raw ? `${raw.trim()} ${code}` : code;
    setRaw(next);
    // Without a frequency code the label is incomplete — guide the user
    // instead of showing the harsh "code not found" error.
    const hasFreq = decodeLabel(next)?.tokens.some((tok) =>
      Object.keys(FREQ_CODES).includes(tok.code.toUpperCase())
    );
    if (!hasFreq) {
      setResult(null);
      setError("");
      setHint(
        lang === "ms"
          ? "Baik! Sekarang pilih kekerapan juga: OM / ON / BD / TDS"
          : "Good! Now also pick how often: OM / ON / BD / TDS"
      );
      return;
    }
    setHint("");
    handleDecode(next);
  };

  const handleDecode = (label: string) => {
    setRaw(label);
    setJustSaved(false);
    setHint("");
    const d = decodeLabel(label);
    if (!d) {
      setResult(null);
      setError(
        lang === "ms"
          ? "Kod frekuensi (BD / TDS / OM / ON…) tidak ditemui. Salin lagi sekali label ubat."
          : "No frequency code (BD / TDS / OM / ON…) found. Please copy the label again."
      );
      return;
    }
    setError("");
    setResult(d);
  };

  const handleSave = () => {
    if (!result) return;
    const med = {
      id: `med-${Date.now()}`,
      rawLabel: raw,
      name: result.name,
      dose: result.dose,
      slots: result.slots,
      foodTiming: result.foodTiming,
      warnings: result.warnings,
      notes: result.notes,
      createdAt: Date.now(),
    };
    addSchedule(med);
    setJustSaved(true);
    router.refresh();
  };

  const instructions = result
    ? instructionsFor(result.slots, result.foodTiming, result.name, result.dose)
    : null;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">{tr("decodeTitle")}</h1>
        <p className="mt-1 text-base font-medium text-slate-500">{tr("decodeIntro")}</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleDecode(raw);
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="label" className="text-lg font-bold text-slate-800">
          {tr("labelField")}
        </label>
        <input
          id="label"
          className="input-lg dose-code"
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setResult(null);
            setError("");
            setHint("");
            setJustSaved(false);
          }}
          placeholder="Contoh: Metformin 500mg BD PC"
          autoComplete="off"
        />
        <button type="submit" className="btn-primary">
          <Search className="h-6 w-6" strokeWidth={2.2} aria-hidden />
          {tr("decodeBtn")}
        </button>
      </form>

      {hint && (
        <p
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-lg font-bold text-teal-800"
        >
          <Lightbulb className="mt-0.5 h-6 w-6 shrink-0" aria-hidden />
          {hint}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-lg font-bold text-red-700"
        >
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      {result && instructions && (
        <section className="card border-teal-200/80">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-teal-900">
              {result.name} {result.dose}
            </h2>
            <span className="dose-code text-sm font-semibold text-slate-400">{raw}</span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <SlotIcons slots={result.slots} />
            <FoodTimingIcon timing={result.foodTiming} />
          </div>

          {result.notes && (
            <p className="mt-4 rounded-xl border border-teal-100 bg-teal-50 p-4 text-lg font-bold text-teal-900">
              {result.notes}
            </p>
          )}

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                {tr("clearBM")}
              </h3>
              <p className="mt-2 text-2xl font-bold leading-snug text-slate-900">
                {instructions.ms}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                {tr("clearEN")}
              </h3>
              <p className="mt-2 text-lg font-semibold leading-snug text-slate-600">
                {instructions.en}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ReadAloudButton
              textMs={instructions.ms}
              textEn={instructions.en}
              variant="secondary"
            />
          </div>

          {result.tokens.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
                {tr("codeMeans")}
              </h3>
              <dl className="mt-2 space-y-2">
                {result.tokens.map((tok, i) => (
                  <div
                    key={`${tok.code}-${i}`}
                    className="flex items-baseline justify-between gap-4 rounded-xl border border-slate-200/80 px-4 py-3"
                  >
                    <dt className="dose-code text-xl font-bold text-teal-700">{tok.code}</dt>
                    <dd className="text-right">
                      <span className="block text-xs font-bold text-slate-400">{tok.term}</span>
                      <span className="block text-base font-semibold text-slate-800">
                        {lang === "ms" ? tok.ms : tok.en}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="mt-5">
              <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-amber-700">
                <AlertTriangle className="h-4 w-4" aria-hidden />
                {tr("safety")}
              </h3>
              <ul className="mt-2 space-y-3">
                {result.warnings.map((w, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-amber-200 bg-[#FEF3C7] p-4 text-base font-semibold text-[#92400E]"
                  >
                    <span className="block font-extrabold">
                      {lang === "ms" ? w.titleMs : w.titleEn}
                    </span>
                    {lang === "ms" ? w.ms : w.en}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5">
            <button type="button" onClick={handleSave} className="btn-primary">
              {justSaved ? (
                <CircleCheck className="h-6 w-6" strokeWidth={2.2} aria-hidden />
              ) : (
                <Save className="h-6 w-6" strokeWidth={2.2} aria-hidden />
              )}
              {justSaved ? tr("saved") : tr("saveSchedule")}
            </button>
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
          {tr("quickCodes")}
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {QUICK_CODES.map((code) => {
            const def = FREQ_CODES[code] ?? FOOD_CODES[code];
            const isFood = code === "AC" || code === "PC";
            return (
              <button
                key={code}
                type="button"
                onClick={() => (isFood ? appendFoodCode(code) : appendCode(code))}
                title={lang === "ms" ? def.ms : def.en}
                className="flex min-h-16 min-w-24 flex-col items-center justify-center rounded-2xl border border-teal-200 bg-white px-4 shadow-sm transition-colors hover:bg-teal-50"
              >
                <span className="dose-code text-xl font-bold text-teal-800">{code}</span>
                <span className="mt-1 text-xs font-semibold text-slate-500">
                  {lang === "ms" ? def.ms : def.en}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
          {tr("samples")}
        </h2>
        <div className="mt-3 grid gap-3">
          {SAMPLE_MEDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleDecode(s.rawLabel)}
              className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-teal-100 bg-teal-50/60 px-5 text-left shadow-sm transition-colors hover:bg-teal-100/70"
            >
              <span>
                <span className="dose-code block text-lg font-bold text-teal-900">
                  {s.rawLabel}
                </span>
                <span className="mt-0.5 block text-sm font-semibold text-slate-500">
                  {s.clinicNote}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card no-print">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-500">
          {tr("codeMeans")}
        </h2>
        <table className="mt-3 w-full text-left text-base">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
              <th className="py-2 pr-4">Kod</th>
              <th className="py-2">{lang === "ms" ? "Maksud" : "Meaning"}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(FREQ_CODES)
              .filter(([code]) => code !== "QID" && code !== "NOCTE" && code !== "HS")
              .map(([code, def]) => (
                <tr key={code} className="border-b border-slate-100">
                  <td className="dose-code py-2 pr-4 text-lg font-bold text-teal-700">{code}</td>
                  <td className="py-2 font-semibold text-slate-700">
                    {lang === "ms" ? def.ms : def.en}
                  </td>
                </tr>
              ))}
            {Object.entries(FOOD_CODES).map(([code, def]) => (
              <tr key={code} className="border-b border-slate-100">
                <td className="dose-code py-2 pr-4 text-lg font-bold text-teal-700">{code}</td>
                <td className="py-2 font-semibold text-slate-700">
                  {lang === "ms" ? def.ms : def.en}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="text-center text-sm font-medium text-slate-400">{tr("disclaimer")}</p>
    </div>
  );
}
