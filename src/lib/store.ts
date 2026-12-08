"use client";

import type { MedSchedule } from "./types";

/**
 * localStorage-backed schedule store. Works offline, no database needed.
 * Key layout:
 *   carekesihatan:schedule  -> MedSchedule[]
 *   carekesihatan:checklist -> { "2026-12-08": { "<medId>": true } }
 */

const SCHEDULE_KEY = "carekesihatan:schedule";
const CHECKLIST_KEY = "carekesihatan:checklist";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSchedules(): MedSchedule[] {
  if (typeof window === "undefined") return [];
  return safeParse<MedSchedule[]>(localStorage.getItem(SCHEDULE_KEY), []);
}

export function saveSchedules(meds: MedSchedule[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(meds));
}

export function addSchedule(med: MedSchedule): MedSchedule[] {
  const meds = loadSchedules();
  // replace if same id or same raw label already saved
  const idx = meds.findIndex((m) => m.id === med.id || m.rawLabel === med.rawLabel);
  if (idx >= 0) meds[idx] = med;
  else meds.push(med);
  saveSchedules(meds);
  return meds;
}

export function removeSchedule(id: string): MedSchedule[] {
  const meds = loadSchedules().filter((m) => m.id !== id);
  saveSchedules(meds);
  return meds;
}

export function todayKey(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

type DayChecks = Record<string, boolean>;

export function loadDayChecks(dateKey?: string): DayChecks {
  if (typeof window === "undefined") return {};
  const key = dateKey ?? todayKey();
  const all = safeParse<Record<string, DayChecks>>(localStorage.getItem(CHECKLIST_KEY), {});
  return all[key] ?? {};
}

/** Toggle one dose slot (e.g. "demo-metformin:pagi") for today. */
export function setSlotCheck(
  medId: string,
  slot: string,
  taken: boolean,
  dateKey?: string,
  allSlotsForMed?: string[]
): DayChecks {
  if (typeof window === "undefined") return {};
  const key = dateKey ?? todayKey();
  const all = safeParse<Record<string, DayChecks>>(localStorage.getItem(CHECKLIST_KEY), {});
  const day = all[key] ?? {};
  // Migrate legacy plain medId check so unchecking a single slot works accurately.
  if (day[medId]) {
    for (const s of allSlotsForMed ?? ["pagi", "tengahari", "malam"]) {
      day[`${medId}:${s}`] = true;
    }
    delete day[medId];
  }
  const slotKey = `${medId}:${slot}`;
  if (taken) day[slotKey] = true;
  else delete day[slotKey];
  all[key] = day;
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(all));
  return day;
}

const PREF_PREFIX = "carekesihatan:pref:";

export function loadPref(name: string): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(`${PREF_PREFIX}${name}`) ?? "";
  } catch {
    return "";
  }
}

export function savePref(name: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    if (value) localStorage.setItem(`${PREF_PREFIX}${name}`, value);
    else localStorage.removeItem(`${PREF_PREFIX}${name}`);
  } catch {
    // ignore storage failures
  }
}

/** True when a specific medicine slot is marked taken today. */
export function isSlotTaken(medId: string, slot: string, day: DayChecks): boolean {
  return !!day[`${medId}:${slot}`];
}

/** Legacy keys (plain medId, pre-per-slot format) count as all-slots-taken. */
export function isLegacyTaken(medId: string, day: DayChecks): boolean {
  return !!day[medId];
}

export function clearAll(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SCHEDULE_KEY);
  localStorage.removeItem(CHECKLIST_KEY);
}
