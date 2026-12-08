"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, CalendarDays, IdCard } from "lucide-react";
import { useLang } from "@/lib/lang-context";

const LINKS = [
  { href: "/", key: "navHome", Icon: Home },
  { href: "/decode", key: "navDecode", Icon: Search },
  { href: "/jadual", key: "navJadual", Icon: CalendarDays },
  { href: "/kad", key: "navKad", Icon: IdCard },
] as const;

export default function NavBar() {
  const pathname = usePathname();
  const { tr } = useLang();

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-xl items-stretch">
        {LINKS.map(({ href, key, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-18 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-center text-sm font-bold ${
                active ? "text-teal-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-x-6 top-0 h-1 rounded-b-full bg-teal-600"
                />
              )}
              <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 2} />
              {tr(key)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
