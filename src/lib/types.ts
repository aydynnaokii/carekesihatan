// Shared domain types for CareKesihatan.

export type DoseSlot = "pagi" | "tengahari" | "malam";

export type FoodTiming = "ac" | "pc" | "neutral";

export interface FoodWarning {
  /** short BM title */
  titleMs: string;
  /** short EN title */
  titleEn: string;
  /** full BM sentence */
  ms: string;
  /** full EN sentence */
  en: string;
}

export interface MedSchedule {
  id: string;
  /** raw label text the user typed / picked */
  rawLabel: string;
  name: string;
  dose: string;
  slots: DoseSlot[];
  foodTiming: FoodTiming;
  warnings: FoodWarning[];
  notes?: string;
  createdAt: number;
}

export interface DecodeResult {
  name: string;
  dose: string;
  slots: DoseSlot[];
  foodTiming: FoodTiming;
  warnings: FoodWarning[];
  /** token-by-token explanation for the "apa maksudnya?" panel */
  tokens: {
    code: string;
    term: string;
    ms: string;
    en: string;
  }[];
  notes?: string;
}
