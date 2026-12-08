"use client";

import { useState } from "react";
import { Volume2, Square } from "lucide-react";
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

  const Icon = isSpeaking ? Square : Volume2;

  return (
    <button
      type="button"
      onClick={handleClick}
      className={variant === "primary" ? "btn-primary" : "btn-secondary"}
      aria-label={isSpeaking ? tr("stopRead") : tr("readAloud")}
    >
      <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden />
      {label ?? (isSpeaking ? tr("stopRead") : tr("readAloud"))}
    </button>
  );
}
