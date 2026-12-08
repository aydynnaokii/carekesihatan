"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { t, type Lang, type PhraseKey } from "./phrases";

const LANG_KEY = "carekesihatan:lang";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggle: () => void;
  tr: (key: PhraseKey) => string;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ms");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "ms" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage failures
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof document !== "undefined") document.documentElement.lang = next;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore storage failures
    }
  };

  const toggle = () => setLang(lang === "ms" ? "en" : "ms");
  const tr = (key: PhraseKey) => t[key][lang];
  return <Ctx.Provider value={{ lang, setLang, toggle, tr }}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
