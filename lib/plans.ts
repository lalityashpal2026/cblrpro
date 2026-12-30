// Central place for the 2 paid plans. If you ever need to change prices
// without touching Supabase site_settings, change the numbers here too
// (both get read — site_settings is the source of truth for the live amount).
export const PLANS = {
  fcard_pro: {
    key: "fcard_pro" as const,
    name: "F-Card Pro Batch",
    price: 4999,
    durationMonths: 6,
    examType: "fcard" as const,
    features: [
      "8 Full-Length CBT Mock Tests (+3/-1)",
      "Sectional Mock Tests Included",
      "Previous Year Question Papers (2019–2026) Included",
      "Free Study Material Included",
      "Total 3000 MCQs with Solutions",
    ],
  },
  gcard_fasttrack: {
    key: "gcard_fasttrack" as const,
    name: "G-Card Fast-Track",
    price: 2499,
    durationMonths: 3,
    examType: "gcard" as const,
    features: [
      "Customs Act, Tariff & ICEGATE Essentials",
      "8 G-Card Specific Mock Tests",
      "Sectional Mock Tests Included",
      "Practical Import/Export Documentation",
      "Free Study Material Included",
    ],
  },
};

export type PlanKey = keyof typeof PLANS;

export function getPlan(key: string) {
  if (key === "fcard_pro" || key === "gcard_fasttrack") return PLANS[key];
  return null;
}
