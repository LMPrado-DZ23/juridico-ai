export const BILLING_UNAVAILABLE_MESSAGE =
  "Assinatura indisponível: o serviço ainda não possui contrato operacional tenant-scoped autorizado neste ambiente.";

export class BillingUnavailableError extends Error {
  constructor() {
    super(BILLING_UNAVAILABLE_MESSAGE);
    this.name = "BillingUnavailableError";
  }
}

const unavailable = async (): Promise<never> => {
  throw new BillingUnavailableError();
};

export const billingService = {
  getSubscription: (_companyId: string) => unavailable(),
  createCheckout: (_companyId: string, _planId: string, _cycle: "monthly" | "yearly") =>
    unavailable(),
};
