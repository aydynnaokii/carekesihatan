"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/lang-context";
import {
  loadSchedules,
  removeSchedule,
  setSlotCheck,
  isSlotTaken,
  isLegacyTaken,
  loadDayChecks,
} from "@/lib/store";
import type { DoseSlot, MedSchedule } from "@/lib/types";
import { FoodTimingIcon } from "@/components/SlotIcons";
import ReadAloudButton from "@/components/ReadAloudButton";

const SLOT_ORDER: DoseSlot[] = ["pagi", "tengahari", "malam"];

export default function JadualPage() {
  const { tr, lang } = useLang();
  const [meds, setMeds] = useState<MedSchedule[]>([]);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [waNumber, setWaNumber] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<MedSchedule | null>(null);

  useEffect(() => {
    setMeds(loadSchedules());
    setChecks(loadDayChecks());
    setHydrated(true);
  }, []);

  // Escape closes the delete confirmation modal.
  useEffect(() => {
    if (!pendingDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingDelete(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pendingDelete]);

  const slotTaken = (med: MedSchedule, slot: DoseSlot) =>
    isSlotTaken(med.id, slot, checks) || isLegacyTaken(med.id, checks);

  const toggleCheck = (medId: string, slot: DoseSlot) => {
    const taken = !isSlotTaken(medId, slot, checks);
    const day = setSlotCheck(medId, slot, taken);
    setChecks({ ...day });
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    setMeds(removeSchedule(pendingDelete.id));
    setPendingDelete(null);
  };

  const bySlot = (slot: DoseSlot) => meds.filter((m) => m.slots.includes(slot));
  const totalDoses = SLOT_ORDER.reduce((n, s) => n + bySlot(s).length, 0);
  const takenDoses = SLOT_ORDER.reduce(
    (n, s) => n + bySlot(s).filter((m) => slotTaken(m, s)).length,
    0
  );
  const allDone = totalDoses > 0 && takenDoses === totalDoses;

  const summaryText = buildWhatsAppSummary(meds, checks, lang);

  const sendWhatsApp = () => {
    const number = waNumber.replace(/[^0-9]/g, "");
    const url = number
      ? `https://wa.me/${number}?text=${encodeURIComponent(summaryText)}`
      : `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
    window.open(url, "_blank", "noopener");
  };

  if (!hydrated) {
    return <p className="text-xl font-bold text-slate-500">…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-black text-blue-800">{tr("jadualTitle")}</h1>
        <p className="mt-2 text-lg font-semibold text-slate-600">
          {tr("todayProgress")}: {takenDoses}/{totalDoses} ✅
        </p>
        {allDone && (
          <p className="mt-2 text-2xl font-black text-green-700">🎉 {tr("waDefaultMsg")}</p>
        )}
      </header>

      {meds.length === 0 && (
        <section className="card border-amber-300 bg-amber-50">
          <p className="text-xl font-bold text-amber-900">{tr("emptySchedule")}</p>
          <Link href="/decode" className="btn-primary mt-4 block text-center">
            🔍 {tr("navDecode")}
          </Link>
        </section>
      )}

      {SLOT_ORDER.map((slot) => {
        const slotMeds = bySlot(slot);
        const slotTitle = tr(slot === "pagi" ? "pagi" : slot === "tengahari" ? "tengahari" : "malam");
        const emoji = slot === "pagi" ? "🌅" : slot === "tengahari" ? "☀️" : "🌙";
        return (
          <section key={slot} className="card">
            <h2 className="flex items-center gap-3 text-2xl font-black text-slate-900">
              <span aria-hidden className="text-4xl">
                {emoji}
              </span>
              {slotTitle}
            </h2>
            {slotMeds.length === 0 ? (
              <p className="mt-3 text-lg font-semibold text-slate-400">—</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {slotMeds.map((med) => {
                  const taken = slotTaken(med, slot);
                  return (
                    <li
                      key={`${slot}-${med.id}`}
                      className={`rounded-2xl border-2 p-4 ${
                        taken ? "border-green-500 bg-green-50" : "border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-2xl font-black text-slate-900">
                            {med.name} {med.dose}
                          </p>
                          <p className="mt-1 text-base font-bold text-slate-500">
                            {med.rawLabel}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <FoodTimingIcon timing={med.foodTiming} />
                            {med.foodTiming !== "neutral" && (
                              <span className="text-base font-bold text-amber-700">
                                {tr(
                                  med.foodTiming === "ac" ? "beforeFood" : "afterFood"
                                )}
                              </span>
                            )}
                          </div>
                          {med.notes && (
                            <p className="mt-1 text-base font-semibold text-slate-600">
                              {med.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleCheck(med.id, slot)}
                          aria-pressed={taken}
                          className={`min-h-16 flex-1 rounded-2xl border-4 px-4 text-xl font-black ${
                            taken
                              ? "border-green-600 bg-green-600 text-white"
                              : "border-slate-400 bg-white text-slate-800"
                          }`}
                        >
                          {taken ? "✅ " : "⬜ "}
                          {tr("checklistDone")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(med)}
                          className="btn-danger"
                          aria-label={`${tr("removeMed")} ${med.name}`}
                        >
                          🗑️
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}

      {meds.length > 0 && (
        <section className="card">
          <h2 className="text-xl font-bold text-slate-800">💬 {tr("waSummary")}</h2>
          <label
            htmlFor="wa"
            className="mt-3 block text-base font-bold text-slate-600"
          >
            {tr("waCaretaker")} (cth / e.g. 60123456789)
          </label>
          <input
            id="wa"
            className="input-lg mt-2"
            inputMode="tel"
            value={waNumber}
            onChange={(e) => setWaNumber(e.target.value)}
            placeholder="60123456789"
          />
          <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-100 p-3 text-sm font-semibold text-slate-700">
            {summaryText}
          </pre>
          <div className="mt-4">
            <button type="button" onClick={sendWhatsApp} className="btn-primary">
              <span aria-hidden className="mr-2">
                💬
              </span>
              {tr("waSummary")}
            </button>
          </div>
        </section>
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/70 p-4"
          onClick={() => setPendingDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            className="w-full max-w-xl rounded-t-3xl border-4 border-slate-700 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-confirm-title" className="text-3xl font-black text-slate-900">
              🗑️ {tr("deleteConfirmTitle")}
            </h2>
            <p className="mt-3 text-2xl font-black text-red-700">
              {pendingDelete.name} {pendingDelete.dose}
            </p>
            <p className="mt-3 text-xl font-semibold text-slate-800">{tr("deleteConfirmBody")}</p>
            <div className="mt-6 flex flex-col gap-4">
              <button type="button" onClick={() => setPendingDelete(null)} className="btn-secondary">
                {tr("deleteCancel")}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="btn-primary !bg-red-700 hover:!bg-red-800"
              >
                <span aria-hidden className="mr-2 text-2xl">
                  🗑️
                </span>
                {tr("deleteConfirm")}
              </button>
            </div>
          </div>
        </div>
      )}

      <ReadAloudButton
        textMs={`Hari ini ada ${totalDoses} dos ubat. ${allDone ? "Semua ubat sudah diambil." : ""}`}
        textEn={`There are ${totalDoses} doses today. ${allDone ? "All medicines have been taken." : ""}`}
      />

      <p className="text-center text-sm font-semibold text-slate-500">{tr("disclaimer")}</p>
    </div>
  );
}

function buildWhatsAppSummary(
  meds: MedSchedule[],
  checks: Record<string, boolean>,
  lang: "ms" | "en"
): string {
  const lines: string[] = [];
  lines.push(lang === "ms" ? "💊 *Jadual Ubat CareKesihatan*" : "💊 *CareKesihatan Medicine Schedule*");
  const date = new Date().toLocaleDateString(lang === "ms" ? "ms-MY" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  lines.push(`📅 ${date}`);

  // Per-slot dose completion: each medicine contributes one entry per slot.
  const slotNames: Record<DoseSlot, { ms: string; en: string }> = {
    pagi: { ms: "Pagi", en: "Morning" },
    tengahari: { ms: "Tgh hari", en: "Noon" },
    malam: { ms: "Malam", en: "Night" },
  };
  let total = 0;
  let taken = 0;
  const perMed: string[] = [];
  for (const med of meds) {
    const slotTexts: string[] = [];
    for (const slot of SLOT_ORDER) {
      if (!med.slots.includes(slot)) continue;
      total++;
      const done = isSlotTaken(med.id, slot, checks) || isLegacyTaken(med.id, checks);
      if (done) taken++;
      slotTexts.push(`${done ? "✅" : "⬜"}${slotNames[slot][lang]}`);
    }
    if (slotTexts.length > 0) {
      perMed.push(`${med.name} ${med.dose}: ${slotTexts.join(" ")}`);
    }
  }
  lines.push(
    lang === "ms"
      ? `✅ Dos diambil: ${taken}/${total}`
      : `✅ Doses taken: ${taken}/${total}`
  );
  lines.push("");
  lines.push(...perMed);
  lines.push("");
  lines.push(
    lang === "ms"
      ? "_Dihantar oleh CareKesihatan — alat bantu, bukan nasihat perubatan._"
      : "_Sent by CareKesihatan — aid only, not medical advice._"
  );
  return lines.join("\n");
}
