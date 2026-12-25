export type ApprovedPricing =
  | { status: "em_definicao" }
  | {
      status: "aprovado";
      currency: "BRL";
      plans: Partial<Record<string, { monthlyCents: number }>>;
    };

// A publicação de valores exige aprovação do proprietário. Esta configuração
// pública permanece sem valores até essa decisão.
export const publicPricing: ApprovedPricing = { status: "em_definicao" };

export function estimateCostPerCase(
  pricing: ApprovedPricing,
  profile: string,
  cases: number,
): number | null {
  if (pricing.status !== "aprovado" || pricing.currency !== "BRL") return null;
  const cents = pricing.plans[profile]?.monthlyCents;
  if (
    typeof cents !== "number" ||
    !Number.isSafeInteger(cents) ||
    cents < 0 ||
    !Number.isSafeInteger(cases) ||
    cases < 1
  ) return null;
  return Math.round(cents / cases);
}
