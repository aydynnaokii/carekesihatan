import type { Lang } from "./phrases";

/**
 * Wrapper around the browser Web Speech API (speechSynthesis).
 * All client-side; no external service.
 *
 * Chrome loads the voice list asynchronously — getVoices() returns []
 * on first call, so we cache whatever we get and re-read on
 * voiceschanged until it is populated.
 */

let voicesCache: SpeechSynthesisVoice[] = [];
let voicesHooked = false;

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function primeVoices(): void {
  if (!speechSupported() || voicesHooked) return;
  voicesHooked = true;
  const read = () => {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) voicesCache = list;
  };
  read();
  window.speechSynthesis.addEventListener("voiceschanged", read);
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return [];
  if (voicesCache.length === 0) {
    primeVoices();
    voicesCache = window.speechSynthesis.getVoices();
  }
  return voicesCache;
}

/** Higher = more natural. Premium/online/neural voices beat legacy system ones. */
function voiceQuality(v: SpeechSynthesisVoice): number {
  const name = `${v.name} ${v.voiceURI}`.toLowerCase();
  let score = 0;
  if (/natural|online|enhanced|premium|neural/.test(name)) score += 4;
  if (/google/.test(name)) score += 3;
  if (/compact|espeak|robosoft/.test(name)) score -= 4; // known robotic voices
  if (v.localService === false) score += 1; // online voices are typically neural
  return score;
}

/**
 * Best voice for the language, or null if none matches (caller should
 * leave utter.voice unset so the browser default still speaks).
 *
 * For BM: ms-MY/ms first; if the device has no Malay voice, an
 * id-ID/id (Bahasa Indonesia) voice shares enough vocabulary to read
 * Malay understandably — far better than an English voice mangling
 * it. English is the last resort.
 */
export function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const voices = getVoices();
  if (voices.length === 0) return null;

  const byLang = (prefixes: string[]) =>
    voices.filter((v) => prefixes.some((p) => v.lang.toLowerCase().replace("_", "-").startsWith(p)));

  const candidates =
    lang === "ms"
      ? [...byLang(["ms-my", "ms"]), ...byLang(["id-id", "id"])]
      : byLang(["en-my", "en-gb", "en-sg", "en-us", "en-au", "en"]);

  const exact =
    lang === "ms"
      ? [...byLang(["ms-my", "ms"]), ...byLang(["id-id", "id"])]
      : byLang(["en-my", "en-gb", "en-sg", "en-us"]);

  return (
    [...(exact.length > 0 ? exact : candidates)].sort(
      (a, b) => voiceQuality(b) - voiceQuality(a)
    )[0] ?? null
  );
}

/**
 * Strip what a TTS engine would read as noise (emoji, arrows, dashes,
 * checkmarks, duplicate spaces) and expand dose shorthand so it is
 * spoken as a word, not letters.
 */
export function cleanForSpeech(text: string, lang: Lang): string {
  let out = text;
  // emoji (incl. ZWJ/keycap sequences) + arrows + misc symbols
  out = out.replace(
    /[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{25A0}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu,
    " "
  );
  out = out
    .replace(/[✅⬜⚠️—–]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s([,.!?;:])/g, "$1")
    .trim();
  // "500mg"/"500 mg" both expand — no \b before mg so "500mg" matches too.
  const mgWord = lang === "ms" ? "miligram" : "milligrams";
  const mcgWord = lang === "ms" ? "mikrogram" : "micrograms";
  const mlWord = lang === "ms" ? "mililiter" : "milliliters";
  const gWord = lang === "ms" ? "gram" : "grams";
  out = out.replace(/(\d)\s*mcg\b/gi, (_m, d: string) => `${d} ${mcgWord}`);
  out = out.replace(/(\d)\s*mg\b/gi, (_m, d: string) => `${d} ${mgWord}`);
  out = out.replace(/(\d)\s*ml\b/gi, (_m, d: string) => `${d} ${mlWord}`);
  out = out.replace(/(\d)\s*g\b/gi, (_m, d: string) => `${d} ${gWord}`);
  return out;
}

function speakWithResolvedVoice(cleaned: string, lang: Lang, onDone?: () => void): void {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(cleaned);
  utter.lang = lang === "ms" ? "ms-MY" : "en-US";
  const voice = pickVoice(lang);
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang; // match the voice's actual locale
  }
  utter.rate = 0.95; // near-natural pace; 0.85 sounded stretched/robotic
  utter.pitch = 1;
  // onerror fires for cancel() too — either way the button resets.
  if (onDone) {
    utter.onend = onDone;
    utter.onerror = onDone;
  }
  window.speechSynthesis.speak(utter);
}

export function speak(text: string, lang: Lang, onDone?: () => void): void {
  if (!speechSupported()) {
    onDone?.();
    return;
  }
  const cleaned = cleanForSpeech(text, lang);
  if (!cleaned) {
    onDone?.();
    return;
  }
  primeVoices();
  // Chrome often returns [] on the very first synchronous getVoices() call.
  // Wait briefly for voiceschanged once so the first click gets a natural voice.
  if (getVoices().length === 0) {
    let fired = false;
    const go = () => {
      if (fired) return;
      fired = true;
      window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
      speakWithResolvedVoice(cleaned, lang, onDone);
    };
    const onVoices = () => {
      voicesCache = window.speechSynthesis.getVoices();
      go();
    };
    window.speechSynthesis.addEventListener("voiceschanged", onVoices);
    window.setTimeout(go, 250);
    return;
  }
  speakWithResolvedVoice(cleaned, lang, onDone);
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speaking(): boolean {
  return speechSupported() && window.speechSynthesis.speaking;
}
