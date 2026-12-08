import { Sun, Sunset, Moon, Utensils, Pill } from "lucide-react";
import type { DoseSlot, FoodTiming } from "@/lib/types";

const SLOT_ICON: Record<DoseSlot, typeof Sun> = {
  pagi: Sun,
  tengahari: Sunset,
  malam: Moon,
};

export function SlotIcons({ slots, size = "lg" }: { slots: DoseSlot[]; size?: "lg" | "sm" }) {
  const dim = size === "lg" ? "h-8 w-8" : "h-5 w-5";
  return (
    <span className="inline-flex items-center gap-2" aria-hidden>
      {(["pagi", "tengahari", "malam"] as DoseSlot[]).map((slot) => {
        const Icon = SLOT_ICON[slot];
        return (
          <span
            key={slot}
            className={slots.includes(slot) ? "" : "opacity-20 grayscale"}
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
