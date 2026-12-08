"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import { SAMPLE_MEDS } from "@/lib/samples";
import { decodeLabel } from "@/lib/decoder";
import { addSchedule, clearAll } from "@/lib/store";
import type { MedSchedule } from "@/lib/types";

export default function DemoModeButton() {
  const router = useRouter();
  const { tr } = useLang();

  const startDemo = () => {
    clearAll();
    const meds: MedSchedule[] = SAMPLE_MEDS.map((sample) => {
      const decoded = decodeLabel(sample.rawLabel)!;
      return {
        id: sample.id,
        rawLabel: sample.rawLabel,
        name: decoded.name,
        dose: decoded.dose,
        slots: decoded.slots,
        foodTiming: decoded.foodTiming,
        warnings: decoded.warnings,
        notes: sample.clinicNote,
        createdAt: Date.now(),
      };
    });
    for (const m of meds) addSchedule(m);
    router.push("/jadual");
  };

  return (
    <button type="button" onClick={startDemo} className="btn-secondary">
      <Sparkles className="h-6 w-6" strokeWidth={2.2} aria-hidden />
      {tr("demoModeLong")}
    </button>
  );
}
