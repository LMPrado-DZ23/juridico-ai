export type PricingBand = {
  minUsers: number;
  maxUsers?: number;
  monthlyCents: number;
  additionalUserCents?: number;
  conditions: string;
};

export type ApprovedPricing =
  | { status: "em_definicao" }
  | { status: "aprovado"; currency: "BRL"; plans: Partial<Record<string, readonly PricingBand[]>> };

// Valores comerciais só podem ser publicados após aprovação do proprietário.
export const publicPricing: ApprovedPricing = { status: "em_definicao" };

export function quotePricing(
  pricing: ApprovedPricing,
  profile: string,
  users: number,
  cases: number,
) {
  if (
    pricing.status !== "aprovado" ||
    pricing.currency !== "BRL" ||
    !Number.isSafeInteger(users) ||
    users < 1 ||
    !Number.isSafeInteger(cases) ||
    cases < 1
  )
    return null;
  const bands = pricing.plans[profile];
  if (
    !bands?.length ||
    bands.some(
      (b) =>
        !Number.isSafeInteger(b.minUsers) ||
        b.minUsers < 1 ||
        (b.maxUsers !== undefined &&
          (!Number.isSafeInteger(b.maxUsers) || b.maxUsers < b.minUsers)) ||
        !Number.isSafeInteger(b.monthlyCents) ||
        b.monthlyCents < 0 ||
        (b.additionalUserCents !== undefined &&
          (!Number.isSafeInteger(b.additionalUserCents) || b.additionalUserCents < 0)) ||
        !b.conditions.trim(),
    )
  )
    return null;
  const matches = bands.filter(
    (b) => users >= b.minUsers && (b.maxUsers === undefined || users <= b.maxUsers),
  );
  if (matches.length !== 1) return null;
  const band = matches[0];
  if (!band) return null;
  const extra = users - band.minUsers;
  if (extra > 0 && band.additionalUserCents === undefined) return null;
  const monthlyCents = band.monthlyCents + extra * (band.additionalUserCents ?? 0);
  if (!Number.isSafeInteger(monthlyCents)) return null;
  return { monthlyCents, centsPerCase: monthlyCents / cases, conditions: band.conditions };
}

export function formatCostPerCase(cents: number) {
  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  if (cents > 0 && cents < 1) return `< ${money.format(1 / 100)}`;
  return money.format(cents / 100);
}
