"use client";

import { useState } from "react";
import { useLang } from "@/lib/lang-context";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";

export default function ReadAloudButton({
  textMs,
  textEn,
  label,
  variant = "primary",
}: {
  textMs: string;
  textEn: string;
  label?: string;
  variant?: "primary" | "secondary";
}) {
  const { lang, tr } = useLang();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const text = lang === "ms" ? textMs : textEn;

  const handleClick = () => {
    if (!speechSupported()) {
      alert(tr("voiceNotSupported"));
      return;
    }
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      speak(text, lang, () => setIsSpeaking(false));
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={variant === "primary" ? "btn-primary" : "btn-secondary"}
      aria-label={isSpeaking ? tr("stopRead") : tr("readAloud")}
    >
      <span aria-hidden className="mr-2 text-2xl">
        {isSpeaking ? "⏹️" : "🔊"}
      </span>
      {label ?? (isSpeaking ? tr("stopRead") : tr("readAloud"))}
    </button>
  );
}
