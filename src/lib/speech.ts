import type { Lang } from "./phrases";

/**
 * Thin wrapper around the browser Web Speech API (speechSynthesis).
 * All client-side; no external service.
 */

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, lang: Lang, onDone?: () => void): void {
  if (!speechSupported() || !text) {
    onDone?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === "ms" ? "ms-MY" : "en-US";
  utter.rate = 0.85; // slower for elderly listeners
  utter.pitch = 1;
  // onerror fires for cancel() too — either way the button resets.
  if (onDone) {
    utter.onend = onDone;
    utter.onerror = onDone;
  }
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking(): void {
  if (!speechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speaking(): boolean {
  return speechSupported() && window.speechSynthesis.speaking;
}
