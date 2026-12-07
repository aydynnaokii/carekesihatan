"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/lang-context";

const LINKS = [
  { href: "/", key: "navHome", icon: "🏠" },
  { href: "/decode", key: "navDecode", icon: "🔍" },
  { href: "/jadual", key: "navJadual", icon: "🗓️" },
  { href: "/kad", key: "navKad", icon: "🪪" },
] as const;

export default function NavBar() {
  const pathname = usePathname();
  const { tr, lang, toggle } = useLang();

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-10 border-t-2 border-slate-300 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-xl items-stretch">
        {LINKS.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-20 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-center text-sm font-bold ${
                active ? "bg-blue-700 text-white" : "text-slate-700"
              }`}
            >
              <span aria-hidden className="text-3xl leading-none">
                {l.icon}
              </span>
              {tr(l.key)}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={toggle}
          className="flex min-h-20 flex-col items-center justify-center gap-1 px-2 text-center text-sm font-bold text-slate-700"
          aria-label={lang === "ms" ? "Switch language to English" : "Tukar bahasa ke Bahasa Melayu"}
        >
          <span aria-hidden className="text-3xl leading-none">
            🌐
          </span>
          {tr("langToggle")}
        </button>
      </div>
    </nav>
  );
}
