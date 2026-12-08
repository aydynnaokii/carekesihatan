"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/lang-context";
import { decodeLabel, instructionsFor } from "@/lib/decoder";
import { SAMPLE_MEDS } from "@/lib/samples";
import { addSchedule } from "@/lib/store";
import { FREQ_CODES, FOOD_CODES } from "@/lib/decoder";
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
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-black text-blue-800">{tr("decodeTitle")}</h1>
        <p className="mt-2 text-lg font-semibold text-slate-600">{tr("decodeIntro")}</p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleDecode(raw);
        }}
        className="flex flex-col gap-4"
      >
        <label htmlFor="label" className="text-xl font-bold text-slate-800">
          {tr("labelField")}
        </label>
        <input
          id="label"
          className="input-lg"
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
          <span aria-hidden className="mr-2">
            🔍
          </span>
          {tr("decodeBtn")}
        </button>
      </form>

      {hint && (
        <p role="status" className="rounded-2xl border-2 border-blue-300 bg-blue-50 p-4 text-lg font-bold text-blue-800">
          💡 {hint}
        </p>
      )}

      {error && (
        <p role="alert" className="card border-red-300 bg-red-50 text-lg font-bold text-red-700">
          ⚠️ {error}
        </p>
      )}

      {result && instructions && (
        <section className="card border-blue-300">
          <h2 className="text-2xl font-black text-blue-800">
            {result.name} {result.dose}
          </h2>
          <p className="mt-1 text-base font-semibold text-slate-500">{raw}</p>

          <div className="mt-4 flex items-center gap-4">
            <SlotIcons slots={result.slots} />
            <FoodTimingIcon timing={result.foodTiming} />
          </div>

          {result.notes && (
            <p className="mt-4 rounded-xl border-2 border-blue-300 bg-blue-50 p-4 text-lg font-bold text-blue-900">
              ℹ️ {result.notes}
            </p>
          )}

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-slate-100 p-4">
              <h3 className="text-base font-bold uppercase tracking-wide text-slate-500">
                {tr("clearBM")}
              </h3>
              <p className="mt-2 text-2xl font-bold leading-snug text-slate-900">{instructions.ms}</p>
            </div>
            <div className="rounded-2xl bg-slate-100 p-4">
              <h3 className="text-base font-bold uppercase tracking-wide text-slate-500">
                {tr("clearEN")}
              </h3>
              <p className="mt-2 text-xl font-semibold leading-snug text-slate-700">
                {instructions.en}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <ReadAloudButton textMs={instructions.ms} textEn={instructions.en} variant="secondary" />
          </div>

          {result.tokens.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-bold text-slate-700">{tr("codeMeans")}</h3>
              <dl className="mt-2 space-y-2">
                {result.tokens.map((tok, i) => (
                  <div
                    key={`${tok.code}-${i}`}
                    className="flex items-baseline justify-between gap-4 rounded-xl border-2 border-slate-200 px-4 py-3"
                  >
                    <dt className="text-2xl font-black text-blue-700">{tok.code}</dt>
                    <dd className="text-right">
                      <span className="block text-sm font-bold text-slate-500">{tok.term}</span>
                      <span className="block text-lg font-semibold text-slate-800">
                        {lang === "ms" ? tok.ms : tok.en}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-bold text-amber-700">
                ⚠️ {tr("safety")}
              </h3>
              <ul className="mt-2 space-y-3">
                {result.warnings.map((w, i) => (
                  <li
                    key={i}
                    className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-lg font-semibold text-amber-900"
                  >
                    <span className="block font-black">
                      {lang === "ms" ? w.titleMs : w.titleEn}
                    </span>
                    {lang === "ms" ? w.ms : w.en}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6">
            <button type="button" onClick={handleSave} className="btn-primary">
              <span aria-hidden className="mr-2">
                💾
              </span>
              {justSaved ? tr("saved") : tr("saveSchedule")}
            </button>
            {justSaved && (
              <p className="mt-3 text-center text-lg font-bold text-green-700">✅ {tr("saved")}</p>
            )}
          </div>
        </section>
      )}

      <section className="card">
        <h2 className="text-lg font-bold text-slate-700">{tr("quickCodes")}</h2>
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
                className="min-h-16 min-w-24 rounded-2xl border-2 border-blue-700 bg-white px-4 text-2xl font-black text-blue-800 hover:bg-blue-50"
              >
                {code}
                <span className="mt-1 block text-xs font-bold text-slate-500">
                  {lang === "ms" ? def.ms : def.en}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-bold text-slate-700">{tr("samples")}</h2>
        <div className="mt-3 grid gap-3">
          {SAMPLE_MEDS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleDecode(s.rawLabel)}
              className="min-h-16 rounded-2xl border-2 border-blue-200 bg-blue-50 px-5 text-left text-xl font-bold text-blue-900 hover:bg-blue-100"
            >
              {s.rawLabel}
              <span className="mt-1 block text-base font-semibold text-slate-600">
                {s.clinicNote}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card no-print">
        <h2 className="text-lg font-bold text-slate-700">{tr("codeMeans")}</h2>
        <table className="mt-3 w-full text-left text-base">
          <thead>
            <tr className="border-b-2 border-slate-300 text-sm uppercase text-slate-500">
              <th className="py-2 pr-4">Kod</th>
              <th className="py-2">{lang === "ms" ? "Maksud" : "Meaning"}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(FREQ_CODES)
              .filter(([code]) => code !== "QID" && code !== "NOCTE" && code !== "HS")
              .map(([code, def]) => (
                <tr key={code} className="border-b border-slate-200">
                  <td className="py-2 pr-4 text-xl font-black text-blue-700">{code}</td>
                  <td className="py-2 font-semibold text-slate-800">
                    {lang === "ms" ? def.ms : def.en}
                  </td>
                </tr>
              ))}
            {Object.entries(FOOD_CODES).map(([code, def]) => (
              <tr key={code} className="border-b border-slate-200">
                <td className="py-2 pr-4 text-xl font-black text-blue-700">{code}</td>
                <td className="py-2 font-semibold text-slate-800">
                  {lang === "ms" ? def.ms : def.en}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="text-center text-sm font-semibold text-slate-500">{tr("disclaimer")}</p>
    </div>
  );
}
