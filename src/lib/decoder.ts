import type { DoseSlot, DecodeResult, FoodTiming, FoodWarning } from "./types";

/**
 * Decoder for Malaysian Klinik Kesihatan medicine label shorthand.
 * Supported frequency codes: BD, TDS, QDS, OD, OM, ON, PRN, STAT, QID.
 * Supported food-timing codes: AC (ante cibum), PC (post cibum).
 */

interface FreqDef {
  slots: DoseSlot[];
  term: string;
  ms: string;
  en: string;
}

export const FREQ_CODES: Record<string, FreqDef> = {
  BD: {
    slots: ["pagi", "malam"],
    term: "Bis in die (BD)",
    ms: "2 kali sehari",
    en: "twice a day",
  },
  TDS: {
    slots: ["pagi", "tengahari", "malam"],
    term: "Ter die sumendus (TDS)",
    ms: "3 kali sehari",
    en: "three times a day",
  },
  QDS: {
    slots: ["pagi", "tengahari", "malam"],
    term: "Quater die sumendus (QDS/QID)",
    ms: "4 kali sehari",
    en: "four times a day",
  },
  QID: {
    slots: ["pagi", "tengahari", "malam"],
    term: "Quater in die (QID)",
    ms: "4 kali sehari",
    en: "four times a day",
  },
  OD: {
    slots: ["pagi"],
    term: "Omni die (OD)",
    ms: "sekali sehari",
    en: "once a day",
  },
  OM: {
    slots: ["pagi"],
    term: "Omni mane (OM)",
    ms: "setiap pagi",
    en: "every morning",
  },
  ON: {
    slots: ["malam"],
    term: "Omni nocte (ON)",
    ms: "setiap malam",
    en: "every night",
  },
  PRN: {
    slots: ["pagi", "tengahari", "malam"],
    term: "Pro re nata (PRN)",
    ms: "bila perlu sahaja",
    en: "when required",
  },
  STAT: {
    slots: ["pagi"],
    term: "Statim (STAT)",
    ms: "segera, satu dos",
    en: "immediately, one dose",
  },
};

export const FOOD_CODES: Record<string, { timing: FoodTiming; term: string; ms: string; en: string }> = {
  AC: {
    timing: "ac",
    term: "Ante cibum (AC)",
    ms: "sebelum makan",
    en: "before food",
  },
  PC: {
    timing: "pc",
    term: "Post cibum (PC)",
    ms: "selepas makan",
    en: "after food",
  },
};

// Medicines known to need specific food / supplement cautions.
interface MedRule {
  match: RegExp;
  warnings: FoodWarning[];
}

const MED_RULES: MedRule[] = [
  {
    match: /metformin/i,
    warnings: [
      {
        titleMs: "Ambil selepas makan",
        titleEn: "Take after food",
        ms: "Metformin perlu diambil SELEPAS makan untuk elak sakit perut dan loya.",
        en: "Metformin should be taken AFTER food to avoid stomach upset and nausea.",
      },
      {
        titleMs: "Elak alkohol",
        titleEn: "Avoid alcohol",
        ms: "Elakkan alkohol semasa ambil metformin — boleh meningkatkan risiko asid laktik.",
        en: "Avoid alcohol while on metformin — it can raise the risk of lactic acidosis.",
      },
    ],
  },
  {
    match: /simvastatin|atorvastatin|rosuvastatin|statin/i,
    warnings: [
      {
        titleMs: "Elak limau gedang (grapefruit)",
        titleEn: "Avoid grapefruit",
        ms: "Jangan makan limau gedang / jus limau gedang — boleh tingkatkan kesan sampingan statin.",
        en: "Do not eat grapefruit or drink its juice — it can increase statin side effects.",
      },
      {
        titleMs: "Elak suplemen CoQ10? Tanya farmasi",
        titleEn: "CoQ10 supplement? Ask pharmacy",
        ms: "Beberapa suplemen boleh berinteraksi. Beritahu farmasi semua vitamin / suplemen yang anda ambil.",
        en: "Some supplements can interact. Tell the pharmacist every vitamin / supplement you take.",
      },
    ],
  },
  {
    match: /warfarin/i,
    warnings: [
      {
        titleMs: "Kekalkan sayur hijau secara konsisten",
        titleEn: "Keep green vegetables consistent",
        ms: "Vitamin K (sayur hijau) boleh lemahkan warfarin. Jangan tiba-tiba banyak atau kurang — kekal sama setiap hari.",
        en: "Vitamin K (leafy greens) can weaken warfarin. Do not suddenly eat lots more or less — keep intake steady.",
      },
      {
        titleMs: "Elak suplemen vitamin K / ginkgo",
        titleEn: "Avoid vitamin K / ginkgo supplements",
        ms: "Suplemen seperti vitamin K, ginkgo dan St John's Wort boleh ganggu warfarin. Tanya doktor dahulu.",
        en: "Supplements such as vitamin K, ginkgo and St John's Wort can interfere with warfarin. Ask your doctor first.",
      },
    ],
  },
  {
    match: /levothyroxine|thyroxine|thyronorm/i,
    warnings: [
      {
        titleMs: "Perut kosong — elak kalsium & besi",
        titleEn: "Empty stomach — avoid calcium & iron",
        ms: "Ambil dengan perut kosong (sebelum sarapan). Elak kalsium, besi dan susu 2–4 jam selepas ubat ini.",
        en: "Take on an empty stomach (before breakfast). Avoid calcium, iron and milk for 2–4 hours after this medicine.",
      },
    ],
  },
  {
    match: /calcium|kalsium/i,
    warnings: [
      {
        titleMs: "Jarakkan dengan besi & thyroxine",
        titleEn: "Space apart from iron & thyroxine",
        ms: "Kalsium boleh halang penyerapan besi dan levothyroxine. Ambil berasingan sekurang-kurangnya 2 jam.",
        en: "Calcium can block absorption of iron and levothyroxine. Take them at least 2 hours apart.",
      },
    ],
  },
  {
    match: /\biron\b|ferrous|fumarate|sulfate/i,
    warnings: [
      {
        titleMs: "Elak teh & kopi",
        titleEn: "Avoid tea & coffee",
        ms: "Teh dan kopi boleh halang penyerapan besi. Ambil besi dengan air atau jus oren (elak jika kencing manis).",
        en: "Tea and coffee can block iron absorption. Take iron with water or orange juice (avoid if diabetic).",
      },
    ],
  },
  {
    match: /allopurinol/i,
    warnings: [
      {
        titleMs: "Banyak air kosong",
        titleEn: "Drink plenty of plain water",
        ms: "Minum sekurang-kurangnya 2 liter air kosong sehari untuk elak batu karang semasa ambil allopurinol.",
        en: "Drink at least 2 litres of plain water daily to avoid kidney stones while on allopurinol.",
      },
    ],
  },
  {
    match: /amoxicillin|augmentin|cefixime|clarithromycin|antibiotik|antibiotic/i,
    warnings: [
      {
        titleMs: "Habiskan antibiotik",
        titleEn: "Finish the antibiotics",
        ms: "Habiskan semua antibiotik walaupun anda rasa sudah baik. Jangan simpan baki untuk lain kali.",
        en: "Finish all the antibiotics even if you feel better. Do not keep leftovers for next time.",
      },
      {
        titleMs: "Elak susu / antasid berhampiran dos",
        titleEn: "Avoid milk / antacids near the dose",
        ms: "Susu dan antasid boleh kurangkan penyerapan sesetengah antibiotik — jarakkan 2 jam.",
        en: "Milk and antacids can reduce absorption of some antibiotics — space them 2 hours apart.",
      },
    ],
  },
];

function titleCaseName(raw: string): string {
  return raw
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function decodeLabel(rawLabel: string): DecodeResult | null {
  const cleaned = rawLabel.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;

  const tokens = cleaned.split(" ").filter(Boolean);
  const upperTokens = tokens.map((tok) => tok.toUpperCase().replace(/[^A-Z]/g, ""));

  let slots: DoseSlot[] | null = null;
  let foodTiming: FoodTiming = "neutral";
  let freqToken = "";
  let foodToken = "";
  const tokensOut: DecodeResult["tokens"] = [];

  for (let i = 0; i < tokens.length; i++) {
    const upper = upperTokens[i];
    if (FREQ_CODES[upper] && !freqToken) {
      freqToken = upper;
      slots = FREQ_CODES[upper].slots;
      tokensOut.push({
        code: tokens[i],
        term: FREQ_CODES[upper].term,
        ms: FREQ_CODES[upper].ms,
        en: FREQ_CODES[upper].en,
      });
    } else if (FOOD_CODES[upper] && !foodToken) {
      foodToken = upper;
      foodTiming = FOOD_CODES[upper].timing;
      tokensOut.push({
        code: tokens[i],
        term: FOOD_CODES[upper].term,
        ms: FOOD_CODES[upper].ms,
        en: FOOD_CODES[upper].en,
      });
    }
  }

  // Dose like "500mg", "5mg", "1g"
  const dose = cleaned.match(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu)\b/i)?.[0] ?? "";

  // Name = tokens that are not frequency codes, food codes, or the dose
  const nameTokens = tokens.filter((tok) => {
    const upper = tok.toUpperCase().replace(/[^A-Z]/g, "");
    if (FREQ_CODES[upper] || FOOD_CODES[upper]) return false;
    if (dose && tok.toLowerCase() === dose.toLowerCase()) return false;
    return true;
  });
  const name = titleCaseName(nameTokens.join(" "));

  // If no frequency code at all, treat as unrecognized label
  if (!slots) return null;

  const allWarnings = dedupeWarnings(matchMedRules(cleaned));

  return {
    name: name || "Ubat",
    dose,
    slots,
    foodTiming,
    warnings: allWarnings,
    tokens: tokensOut,
  };
}

function matchMedRules(label: string): FoodWarning[] {
  const out: FoodWarning[] = [];
  for (const rule of MED_RULES) {
    if (rule.match.test(label)) out.push(...rule.warnings);
  }
  return out;
}

function dedupeWarnings(list: FoodWarning[]): FoodWarning[] {
  const seen = new Set<string>();
  return list.filter((w) => {
    const key = w.titleEn;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Simple BM/EN instruction sentences for a decoded medicine. */
export function instructionsFor(
  slots: DoseSlot[],
  foodTiming: FoodTiming,
  name: string,
  dose: string
): { ms: string; en: string } {
  const slotNames: Record<DoseSlot, { ms: string; en: string }> = {
    pagi: { ms: "pagi", en: "morning" },
    tengahari: { ms: "tengah hari", en: "noon" },
    malam: { ms: "malam", en: "night" },
  };
  const foodPhrases: Record<FoodTiming, { ms: string; en: string }> = {
    ac: { ms: "SEBELUM makan", en: "BEFORE food" },
    pc: { ms: "SELEPAS makan", en: "AFTER food" },
    neutral: { ms: "", en: "" },
  };

  const dosePart = dose ? ` ${dose}` : "";
  const when = slots.map((s) => slotNames[s]).map((s) => ({ ms: s.ms, en: s.en }));
  const listMs = when.map((w) => w.ms).join(", ");
  const listEn = when.map((w) => w.en).join(", ");
  const food = foodPhrases[foodTiming];

  return {
    ms: `Ambil ubat ini (${name}${dosePart}) ${listMs}${food.ms ? " — " + food.ms : ""}.`,
    en: `Take this medicine (${name}${dosePart}) in the ${listEn}${food.en ? " — " + food.en : ""}.`,
  };
}
