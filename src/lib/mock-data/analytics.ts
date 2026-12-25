import type {
  DailyTrendPoint,
  HourlyFlowPoint,
  Recommendation,
} from "@/lib/types";

function buildTrendSeries(days: number): DailyTrendPoint[] {
  const result: DailyTrendPoint[] = [];
  const baseDate = new Date("2026-12-25T00:00:00Z");

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setUTCDate(baseDate.getUTCDate() - i);
    const seed = Math.sin(i * 0.65) * 14 + Math.cos(i * 0.35) * 8;
    const weekendFactor = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? -24 : 0;
    const totalTons = Math.max(210, Math.round((294 + seed + weekendFactor) * 10) / 10);

    const recyclable = Math.round(totalTons * (0.37 + Math.sin(i * 0.2) * 0.02) * 10) / 10;
    const organic = Math.round(totalTons * (0.28 + Math.cos(i * 0.25) * 0.02) * 10) / 10;
    const hazardous = Math.round(totalTons * (0.045 + Math.sin(i * 0.4) * 0.008) * 10) / 10;
    const eWaste = Math.round(totalTons * (0.065 + Math.cos(i * 0.3) * 0.01) * 10) / 10;
    const general = Math.max(
      20,
      Math.round((totalTons - recyclable - organic - hazardous - eWaste) * 10) / 10
    );

    const progressBoost = ((days - i) / days) * 4.2;
    const segregationRate =
      Math.round((78.6 + progressBoost + Math.sin(i * 0.5) * 1.4) * 10) / 10;
    const recoveryRate =
      Math.round((66.8 + progressBoost * 0.95 + Math.cos(i * 0.45) * 1.8) * 10) / 10;
    const landfillDiverted = Math.round((totalTons * (recoveryRate / 100)) * 10) / 10;
    const landfillSent = Math.round((totalTons - landfillDiverted) * 10) / 10;
    const recoveryPotential = Math.round((totalTons * 0.84) * 10) / 10;

    result.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      totalTons,
      recyclable,
      organic,
      hazardous,
      eWaste,
      general,
      segregationRate: Math.min(96, segregationRate),
      recoveryRate: Math.min(89, recoveryRate),
      landfillDiverted,
      landfillSent,
      recoveryPotential,
    });
  }
  return result;
}

export const DAILY_TRENDS_30D: DailyTrendPoint[] = buildTrendSeries(30);

export const HOURLY_FLOW: HourlyFlowPoint[] = [
  { hour: "06:00", itemsScanned: 3120, usefulObjects: 84, avgConfidence: 93.1, contaminationAlerts: 1 },
  { hour: "07:00", itemsScanned: 4860, usefulObjects: 132, avgConfidence: 93.8, contaminationAlerts: 2 },
  { hour: "08:00", itemsScanned: 6420, usefulObjects: 185, avgConfidence: 94.2, contaminationAlerts: 3 },
  { hour: "09:00", itemsScanned: 7810, usefulObjects: 244, avgConfidence: 94.9, contaminationAlerts: 2 },
  { hour: "10:00", itemsScanned: 8450, usefulObjects: 296, avgConfidence: 95.3, contaminationAlerts: 1 },
  { hour: "11:00", itemsScanned: 7920, usefulObjects: 261, avgConfidence: 94.7, contaminationAlerts: 2 },
  { hour: "12:00", itemsScanned: 9140, usefulObjects: 318, avgConfidence: 95.1, contaminationAlerts: 4 },
  { hour: "13:00", itemsScanned: 8730, usefulObjects: 289, avgConfidence: 94.6, contaminationAlerts: 3 },
];

export const REUSABILITY_DISTRIBUTION = [
  { bucket: "0–20", label: "Dispose", count: 412, color: "#dc2626" },
  { bucket: "21–40", label: "Low", count: 298, color: "#f97316" },
  { bucket: "41–60", label: "Recycle", count: 645, color: "#f59e0b" },
  { bucket: "61–80", label: "Recover", count: 984, color: "#0284c7" },
  { bucket: "81–100", label: "Reuse/Donate", count: 526, color: "#16a34a" },
];

export const INITIAL_RECOMMENDATIONS: Recommendation[] = [
  {
    id: "rec-01",
    title: "Deploy AI optical diverter for LDPE film at Harborfront",
    summary:
      "Market Bay experiences 18.7% contamination largely from flexible produce bags tangling sorting belts. Adding pre-screen air jets lifts compost purity above 93%.",
    category: "Organic",
    impact: "High",
    zoneId: "zone-harbor-market",
    estimatedDiversionTonsPerMonth: 42.5,
    estimatedCo2SavingsTons: 31.8,
    estimatedAnnualSavingsUsd: 118000,
    effort: "Medium",
    status: "Proposed",
    tags: ["Contamination", "Air Jet", "Market Pier"],
  },
  {
    id: "rec-02",
    title: "Expand School & Library Refurbish Loop from Northgate",
    summary:
      "EcoSalvage AI flagged 140+ laptops, monitors, and routers rated ≥78 reusability this month. Direct weekly routing doubles municipal asset recovery.",
    category: "E-Waste",
    impact: "High",
    zoneId: "zone-tech-ewaste",
    estimatedDiversionTonsPerMonth: 11.4,
    estimatedCo2SavingsTons: 89.2,
    estimatedAnnualSavingsUsd: 214000,
    effort: "Low",
    status: "Scheduled",
    tags: ["Circular Economy", "Useful Objects", "Refurbish"],
  },
  {
    id: "rec-03",
    title: "Shift Downtown Collection Window to 05:30 Dynamic Dispatch",
    summary:
      "BIN-DT-12 hits 87% fill by 12:30 during civic events. Triggering dynamic truck routes at 72% predicted fill cuts overflow incidents by 68% and lowers fuel burn.",
    category: "Logistics",
    impact: "High",
    zoneId: "zone-downtown-hub",
    estimatedDiversionTonsPerMonth: 19.0,
    estimatedCo2SavingsTons: 22.6,
    estimatedAnnualSavingsUsd: 64500,
    effort: "Low",
    status: "Applied",
    tags: ["Routing", "Overflow Prevention", "Fuel"],
  },
  {
    id: "rec-04",
    title: "Add Automated Composite Coffee Cup Reject Chute",
    summary:
      "Wax-lined cups account for 34% of paper-bale downgrades at Central MRF. Smart chute ejection restores #1 fiber resale tier.",
    category: "Recyclable",
    impact: "Medium",
    zoneId: "zone-central-mrf",
    estimatedDiversionTonsPerMonth: 28.0,
    estimatedCo2SavingsTons: 17.4,
    estimatedAnnualSavingsUsd: 79000,
    effort: "Medium",
    status: "Proposed",
    tags: ["Paper Purity", "MRF Line B"],
  },
  {
    id: "rec-05",
    title: "Isolate Freight Sector Solvent Bays with Smart Locks",
    summary:
      "Interlocking HazMat locker lids with VOC telemetry prevents mixing reactive drums during unmonitored night shifts.",
    category: "Hazardous",
    impact: "High",
    zoneId: "zone-industrial-ts",
    estimatedDiversionTonsPerMonth: 8.6,
    estimatedCo2SavingsTons: 14.1,
    estimatedAnnualSavingsUsd: 92000,
    effort: "High",
    status: "Proposed",
    tags: ["Safety", "VOC Telemetry", "Compliance"],
  },
  {
    id: "rec-06",
    title: "Vendor Reusable Produce Crate Return Credit",
    summary:
      "AI counts 320+ intact wooden crates discarded weekly at Market Pier. Issuing digital return credits recovers $19k/yr in packaging timber.",
    category: "Operations",
    impact: "Medium",
    zoneId: "zone-harbor-market",
    estimatedDiversionTonsPerMonth: 15.2,
    estimatedCo2SavingsTons: 12.9,
    estimatedAnnualSavingsUsd: 41200,
    effort: "Low",
    status: "Scheduled",
    tags: ["Reuse", "Incentives", "Timber"],
  },
];
