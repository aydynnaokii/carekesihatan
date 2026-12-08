"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sun,
  Sunset,
  Moon,
  Trash2,
  MessageCircle,
  CircleCheck,
  Search,
} from "lucide-react";
import { useLang } from "@/lib/lang-context";
import {
  loadSchedules,
  removeSchedule,
  setSlotCheck,
  isSlotTaken,
  isLegacyTaken,
  loadDayChecks,
  loadPref,
  savePref,
} from "@/lib/store";
import type { DoseSlot, MedSchedule } from "@/lib/types";
import { FoodTimingIcon } from "@/components/SlotIcons";
import ReadAloudButton from "@/components/ReadAloudButton";

const SLOT_ORDER: DoseSlot[] = ["pagi", "tengahari", "malam"];
const SLOT_ICON: Record<DoseSlot, typeof Sun> = {
  pagi: Sun,
  tengahari: Sunset,
  malam: Moon,
};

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
    setWaNumber(loadPref("wa"));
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

  const toggleCheck = (med: MedSchedule, slot: DoseSlot) => {
    const taken = !slotTaken(med, slot);
    const day = setSlotCheck(med.id, slot, taken, undefined, med.slots);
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
    return <p className="text-lg font-bold text-slate-400">…</p>;
  }

  const speechMs = buildScheduleSpeech(meds, checks, "ms");
  const speechEn = buildScheduleSpeech(meds, checks, "en");

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900">{tr("jadualTitle")}</h1>
        <p className="mt-1 text-base font-medium text-slate-500">
          {tr("todayProgress")}: {takenDoses}/{totalDoses}
        </p>
        {allDone && (
          <p className="mt-2 flex items-center gap-2 text-xl font-extrabold text-teal-700">
            <CircleCheck className="h-6 w-6" aria-hidden />
            {tr("waDefaultMsg")}
          </p>
        )}
      </header>

      {meds.length === 0 && (
        <section className="card border-amber-200 bg-amber-50">
          <p className="text-lg font-bold text-amber-900">{tr("emptySchedule")}</p>
          <Link href="/decode" className="btn-primary mt-4">
            <Search className="h-6 w-6" strokeWidth={2.2} aria-hidden />
            {tr("navDecode")}
          </Link>
        </section>
      )}

      {SLOT_ORDER.map((slot) => {
        const slotMeds = bySlot(slot);
        const slotTitle = tr(slot === "pagi" ? "pagi" : slot === "tengahari" ? "tengahari" : "malam");
        const Icon = SLOT_ICON[slot];
        return (
          <section key={slot} className="card">
            <h2 className="flex items-center gap-3 text-lg font-extrabold text-slate-900">
              <span
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700"
              >
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              {slotTitle}
            </h2>
            {slotMeds.length === 0 ? (
              <p className="mt-3 text-base font-semibold text-slate-300">—</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {slotMeds.map((med) => {
                  const taken = slotTaken(med, slot);
                  return (
                    <li
                      key={`${slot}-${med.id}`}
                      className={`rounded-2xl border p-4 transition-colors ${
                        taken
                          ? "border-teal-200 bg-teal-50/70"
                          : "border-slate-200/80 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xl font-extrabold text-slate-900">
                            {med.name} {med.dose}
                          </p>
                          <p className="dose-code mt-0.5 text-sm font-semibold text-slate-400">
                            {med.rawLabel}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <FoodTimingIcon timing={med.foodTiming} />
                            {med.foodTiming !== "neutral" && (
                              <span className="text-sm font-bold text-amber-700">
                                {tr(med.foodTiming === "ac" ? "beforeFood" : "afterFood")}
                              </span>
                            )}
                          </div>
                          {med.notes && (
                            <p className="mt-1 text-sm font-semibold text-slate-500">
                              {med.notes}
                            </p>
                          )}
                        </div>
                        {taken && (
                          <CircleCheck className="h-7 w-7 shrink-0 text-teal-600" aria-hidden />
                        )}
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleCheck(med, slot)}
                          aria-pressed={taken}
                          className={`flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-lg font-bold transition-colors ${
                            taken
                              ? "border-teal-700 bg-teal-700 text-white shadow-sm hover:bg-teal-800"
                              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {taken && <CircleCheck className="h-5 w-5" aria-hidden />}
                          {tr("checklistDone")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(med)}
                          className="btn-danger-outline"
                          aria-label={`${tr("removeMed")} ${med.name}`}
                        >
                          <Trash2 className="h-5 w-5" aria-hidden />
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
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-800">
            <MessageCircle className="h-5 w-5 text-teal-700" aria-hidden />
            {tr("waSummary")}
          </h2>
          <label htmlFor="wa" className="mt-3 block text-sm font-bold text-slate-500">
            {tr("waCaretaker")} (cth / e.g. 60123456789)
          </label>
          <input
            id="wa"
            className="input-lg mt-2"
            inputMode="tel"
            value={waNumber}
            onChange={(e) => {
              setWaNumber(e.target.value);
              savePref("wa", e.target.value);
            }}
            placeholder="60123456789"
          />
          <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">
            {summaryText}
          </pre>
          <div className="mt-4">
            <button type="button" onClick={sendWhatsApp} className="btn-primary">
              <MessageCircle className="h-6 w-6" strokeWidth={2.2} aria-hidden />
              {tr("waSummary")}
            </button>
          </div>
        </section>
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setPendingDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            className="w-full max-w-xl rounded-t-3xl border-t border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="delete-confirm-title"
              className="flex items-center gap-3 text-2xl font-extrabold text-slate-900"
            >
              <Trash2 className="h-6 w-6 text-red-600" aria-hidden />
              {tr("deleteConfirmTitle")}
            </h2>
            <p className="mt-3 text-2xl font-extrabold text-red-700">
              {pendingDelete.name} {pendingDelete.dose}
            </p>
            <p className="mt-3 text-lg font-semibold text-slate-700">
              {tr("deleteConfirmBody")}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="btn-secondary"
              >
                {tr("deleteCancel")}
              </button>
              <button type="button" onClick={confirmDelete} className="btn-danger-solid">
                <Trash2 className="h-6 w-6" strokeWidth={2.2} aria-hidden />
                {tr("deleteConfirm")}
              </button>
            </div>
          </div>
        </div>
      )}

      <ReadAloudButton textMs={speechMs} textEn={speechEn} />

      <p className="text-center text-sm font-medium text-slate-400">{tr("disclaimer")}</p>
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

function buildScheduleSpeech(
  meds: MedSchedule[],
  checks: Record<string, boolean>,
  lang: "ms" | "en"
): string {
  const slotLabel: Record<DoseSlot, { ms: string; en: string }> = {
    pagi: { ms: "waktu pagi", en: "morning" },
    tengahari: { ms: "waktu tengah hari", en: "noon" },
    malam: { ms: "waktu malam", en: "night" },
  };

  let total = 0;
  let taken = 0;
  const remainingBySlot: string[] = [];

  for (const slot of SLOT_ORDER) {
    const slotMeds = meds.filter((m) => m.slots.includes(slot));
    const pendingNames: string[] = [];
    for (const med of slotMeds) {
      total++;
      const done = isSlotTaken(med.id, slot, checks) || isLegacyTaken(med.id, checks);
      if (done) taken++;
      else pendingNames.push(med.name);
    }
    if (pendingNames.length > 0) {
      remainingBySlot.push(`${slotLabel[slot][lang]}: ${pendingNames.join(", ")}`);
    }
  }

  if (total === 0) {
    return lang === "ms"
      ? "Belum ada ubat dalam jadual hari ini."
      : "There are no medicines in your schedule today.";
  }

  if (taken === total) {
    return lang === "ms"
      ? `Tahniah! Semua ${total} dos ubat hari ini sudah diambil.`
      : `Well done! All ${total} medicine doses for today have been taken.`;
  }

  const remaining = total - taken;
  const list = remainingBySlot.join(". ");

  if (taken === 0) {
    return lang === "ms"
      ? `Hari ini ada ${total} dos ubat dan belum ada yang diambil lagi. ${list}.`
      : `There are ${total} medicine doses today and none have been taken yet. ${list}.`;
  }

  return lang === "ms"
    ? `Hari ini ${taken} daripada ${total} dos sudah diambil. Tinggal ${remaining} dos lagi. ${list}.`
    : `Today ${taken} of ${total} doses have been taken. ${remaining} doses remaining. ${list}.`;
}
