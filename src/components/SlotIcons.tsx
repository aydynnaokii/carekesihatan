import { Sun, Sunset, Moon, Utensils, Pill } from "lucide-react";
import type { DoseSlot, FoodTiming } from "@/lib/types";

const SLOT_ICON: Record<DoseSlot, typeof Sun> = {
  pagi: Sun,
  tengahari: Sunset,
  malam: Moon,
};

const SLOT_LABEL: Record<DoseSlot, { ms: string; en: string }> = {
  pagi: { ms: "Pagi", en: "Morning" },
  tengahari: { ms: "Tgh hari", en: "Noon" },
  malam: { ms: "Malam", en: "Night" },
};

export function SlotIcons({
  slots,
  size = "lg",
  lang,
}: {
  slots: DoseSlot[];
  size?: "lg" | "sm";
  lang?: "ms" | "en";
}) {
  const dim = size === "lg" ? "h-6 w-6" : "h-5 w-5";
  if (lang) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        {(["pagi", "tengahari", "malam"] as DoseSlot[])
          .filter((slot) => slots.includes(slot))
          .map((slot) => {
            const Icon = SLOT_ICON[slot];
            return (
              <span
                key={slot}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-sm font-bold text-teal-800 border border-teal-200"
              >
                <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                {SLOT_LABEL[slot][lang]}
              </span>
            );
          })}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2" aria-hidden>
      {(["pagi", "tengahari", "malam"] as DoseSlot[]).map((slot) => {
        const Icon = SLOT_ICON[slot];
        return (
          <span
            key={slot}
            className={slots.includes(slot) ? "text-teal-700" : "opacity-20 grayscale"}
            title={slot}
          >
            <Icon className={dim} strokeWidth={2.2} />
          </span>
        );
      })}
    </span>
  );
}

export function FoodTimingIcon({ timing }: { timing: FoodTiming }) {
  if (timing === "ac")
    return (
      <span className="inline-flex items-center gap-1 text-amber-700" aria-hidden>
        <Utensils className="h-5 w-5" strokeWidth={2.2} />
        <span className="text-lg font-bold">→</span>
        <Pill className="h-5 w-5" strokeWidth={2.2} />
      </span>
    );
  if (timing === "pc")
    return (
      <span className="inline-flex items-center gap-1 text-amber-700" aria-hidden>
        <Pill className="h-5 w-5" strokeWidth={2.2} />
        <span className="text-lg font-bold">→</span>
        <Utensils className="h-5 w-5" strokeWidth={2.2} />
      </span>
    );
  return null;
}
