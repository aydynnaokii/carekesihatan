// Bilingual (BM / EN) UI phrase dictionary.

export type Lang = "ms" | "en";

export const t = {
  appName: { ms: "CareKesihatan", en: "CareKesihatan" },
  tagline: {
    ms: "Faham label ubat klinik — sekali baca",
    en: "Understand clinic medicine labels — at one glance",
  },
  langToggle: { ms: "English", en: "Bahasa Melayu" },
  demoMode: { ms: "Cuba Demo", en: "Try Demo" },
  demoModeLong: {
    ms: "Mod Demo (4 sampel ubat)",
    en: "Demo Mode (4 sample medicines)",
  },
  // navigation
  navHome: { ms: "Utama", en: "Home" },
  navDecode: { ms: "Semak Ubat", en: "Check Meds" },
  navJadual: { ms: "Jadual", en: "Schedule" },
  navKad: { ms: "Kad Ubat", en: "Med Card" },
  // home
  bigProblem: {
    ms: "Tak faham label ubat dari Klinik Kesihatan?",
    en: "Can't read your Klinik Kesihatan medicine labels?",
  },
  bigSolution: {
    ms: "Taip kod seperti “BD AC” — kami terangkan dengan mudah, besar, dan boleh dibaca kuat.",
    en: "Type codes like “BD AC” — we explain them simply, in large print, and out loud.",
  },
  step1: { ms: "1. Taip atau pilih label", en: "1. Type or pick a label" },
  step2: { ms: "2. Baca arahan jelas", en: "2. Read clear instructions" },
  step3: { ms: "3. Simpan ke jadual harian", en: "3. Save to daily schedule" },
  // decoder page
  decodeTitle: { ms: "Taip Label Ubat", en: "Enter Medicine Label" },
  decodeIntro: {
    ms: "Salin tulisan dari bungkusan ubat, contohnya: Metformin 500mg BD PC",
    en: "Copy the writing from the medicine packet, for example: Metformin 500mg BD PC",
  },
  labelField: { ms: "Label ubat", en: "Medicine label" },
  decodeBtn: { ms: "Terangkan Label", en: "Explain Label" },
  readAloud: { ms: "Baca Kuat", en: "Read Aloud" },
  stopRead: { ms: "Berhenti", en: "Stop" },
  samples: { ms: "Atau pilih sampel label:", en: "Or pick a sample label:" },
  quickCodes: {
    ms: "Tekan kod untuk tambah:",
    en: "Tap a code to add it:",
  },
  codeMeans: { ms: "Maksud kod", en: "What the codes mean" },
  clearBM: { ms: "Arahan Mudah (BM)", en: "Simple Instructions (BM)" },
  clearEN: { ms: "Simple Instructions (EN)", en: "Simple Instructions (EN)" },
  safety: { ms: "Amaran Keselamatan", en: "Safety Warnings" },
  saveSchedule: { ms: "Simpan ke Jadual Saya", en: "Save to My Schedule" },
  saved: { ms: "Disimpan!", en: "Saved!" },
  voiceNotSupported: {
    ms: "Pelayar anda tidak menyokong bacaan suara.",
    en: "Your browser does not support voice playback.",
  },
  // schedule page
  jadualTitle: { ms: "Jadual Ubat Harian", en: "Daily Medicine Schedule" },
  pagi: { ms: "Pagi", en: "Morning" },
  tengahari: { ms: "Tengah Hari", en: "Noon" },
  malam: { ms: "Malam", en: "Night" },
  beforeFood: { ms: "Sebelum makan", en: "Before food" },
  afterFood: { ms: "Selepas makan", en: "After food" },
  withFood: { ms: "Dengan / selepas makan", en: "With / after food" },
  noFoodRule: { ms: "Tiada had makanan", en: "No food restriction" },
  checklistDone: { ms: "Sudah diambil?", en: "Taken?" },
  removeMed: { ms: "Buang", en: "Remove" },
  deleteConfirmTitle: {
    ms: "Buang ubat ini?",
    en: "Remove this medicine?",
  },
  deleteConfirmBody: {
    ms: "Anda pasti mahu buang ubat ini daripada senarai?",
    en: "Are you sure you want to remove this medicine from your list?",
  },
  deleteCancel: { ms: "Batal", en: "Cancel" },
  deleteConfirm: { ms: "Ya, Buang", en: "Yes, Remove" },
  emptySchedule: {
    ms: "Belum ada ubat. Pergi ke “Semak Ubat” atau cuba Mod Demo.",
    en: "No medicines yet. Go to “Check Meds” or try Demo Mode.",
  },
  clearLabel: { ms: "Kosongkan", en: "Clear" },
  waSummary: { ms: "Hantar ke WhatsApp", en: "Send to WhatsApp" },
  waCaretaker: {
    ms: "Nombor penjaga (WhatsApp)",
    en: "Caregiver's WhatsApp number",
  },
  waDefaultMsg: {
    ms: "Ubat hari ini sudah diambil sepenuhnya",
    en: "Today's medicines have all been taken",
  },
  todayProgress: { ms: "Ubat hari ini", en: "Today's medicines" },
  // kad page
  kadTitle: { ms: "Kad Ubat Klinik", en: "Clinic Medicine Card" },
  kadIntro: {
    ms: "Muka surat ini untuk dicetak dan dibawa ke Klinik Kesihatan semasa susulan.",
    en: "Print this page and bring it to the Klinik Kesihatan during follow-up.",
  },
  printBtn: { ms: "Cetak Kad", en: "Print Card" },
  kadPatient: { ms: "Nama pesakit", en: "Patient name" },
  kadDate: { ms: "Dikemas kini", en: "Updated" },
  kadFooter: {
    ms: "Bawa kad ini semasa temu janji klinik. Rujuk doktor / farmasi untuk sebarang pertukaran ubat.",
    en: "Bring this card to your clinic appointment. Consult a doctor / pharmacist for any medicine changes.",
  },
  disclaimer: {
    ms: "Alat bantu sahaja — bukan nasihat perubatan. Sentiasa ikut arahan doktor / farmasi.",
    en: "Aid only — not medical advice. Always follow your doctor's / pharmacist's instructions.",
  },
} as const;

export type PhraseKey = keyof typeof t;
