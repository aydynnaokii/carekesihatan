"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { t, type Lang, type PhraseKey } from "./phrases";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  tr: (key: PhraseKey) => string;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ms");
  const toggle = () => setLang((l) => (l === "ms" ? "en" : "ms"));
  const tr = (key: PhraseKey) => t[key][lang];
  return <Ctx.Provider value={{ lang, setLang, toggle, tr }}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
