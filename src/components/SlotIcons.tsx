import type { DoseSlot, FoodTiming } from "@/lib/types";

const SLOT_EMOJI: Record<DoseSlot, string> = {
  pagi: "🌅",
  tengahari: "☀️",
  malam: "🌙",
};

export function SlotIcons({ slots, size = "lg" }: { slots: DoseSlot[]; size?: "lg" | "sm" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${size === "lg" ? "text-4xl" : "text-2xl"}`}>
      {(["pagi", "tengahari", "malam"] as DoseSlot[]).map((slot) => (
        <span
          key={slot}
          aria-hidden
          className={slots.includes(slot) ? "" : "opacity-25 grayscale"}
          title={slot}
        >
          {SLOT_EMOJI[slot]}
        </span>
      ))}
    </span>
  );
}

export function FoodTimingIcon({ timing }: { timing: FoodTiming }) {
  if (timing === "ac")
    return (
      <span className="inline-flex items-center gap-1 text-2xl font-bold text-amber-700">
        🍽️ <span aria-hidden>→</span> 💊 <span className="sr-only">medicine before food</span>
      </span>
    );
  if (timing === "pc")
    return (
      <span className="inline-flex items-center gap-1 text-2xl font-bold text-amber-700">
        💊 <span aria-hidden>→</span> 🍽️ <span className="sr-only">medicine after food</span>
      </span>
    );
  return null;
}
