"use client";

import { useRouter } from "next/navigation";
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
    saveAll(meds);
    router.push("/jadual");
  };

  return (
    <button type="button" onClick={startDemo} className="btn-secondary">
      <span aria-hidden className="mr-2 text-2xl">
        ✨
      </span>
      {tr("demoModeLong")}
    </button>
  );
}

function saveAll(meds: MedSchedule[]) {
  for (const m of meds) addSchedule(m);
}
