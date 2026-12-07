// Four realistic (fictional) sample Klinik Kesihatan labels for Demo Mode.
// No real patient data — names are generic and dates omitted.

export interface SampleMed {
  id: string;
  rawLabel: string;
  clinicNote: string;
}

export const SAMPLE_MEDS: SampleMed[] = [
  {
    id: "demo-metformin",
    rawLabel: "Metformin 500mg BD PC",
    clinicNote: "Kencing manis (diabetes)",
  },
  {
    id: "demo-amlodipine",
    rawLabel: "Amlodipine 5mg OD OM",
    clinicNote: "Tekanan darah tinggi (hypertension)",
  },
  {
    id: "demo-simvastatin",
    rawLabel: "Simvastatin 20mg ON",
    clinicNote: "Kolestrol tinggi (high cholesterol)",
  },
  {
    id: "demo-amoxicillin",
    rawLabel: "Amoxicillin 250mg TDS PC",
    clinicNote: "Jangkitan tekak (throat infection)",
  },
];

/** Demo mode builds these into a full schedule in localStorage. */
export const DEMO_SCHEDULE = SAMPLE_MEDS;
