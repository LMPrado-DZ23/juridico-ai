export type PricingPlan = "free" | "starter" | "pro" | "business" | "enterprise";

export interface PlanLimits {
  monthly_documents: number;
  signatures_per_month: number;
  vault_storage_gb: number;
  ai_tokens_monthly: number;
  max_users: number;
  features: string[];
}

export const PLAN_CONFIGS: Record<PricingPlan, PlanLimits> = {
  free: {
    monthly_documents: 2,
    signatures_per_month: 2,
    vault_storage_gb: 0.5,
    ai_tokens_monthly: 10000,
    max_users: 1,
    features: ["Sofia Chat Básico", "Vault DZ23"],
  },
  starter: {
    monthly_documents: 10,
    signatures_per_month: 10,
    vault_storage_gb: 2,
    ai_tokens_monthly: 50000,
    max_users: 3,
    features: ["Sofia Contratos IA", "Sign Engine", "Certificado de Evidência"],
  },
  pro: {
    monthly_documents: 50,
    signatures_per_month: 50,
    vault_storage_gb: 10,
    ai_tokens_monthly: 200000,
    max_users: 10,
    features: ["Workflow Engine", "Audit Log Enterprise", "Marketplace Premium"],
  },
  business: {
    monthly_documents: 200,
    signatures_per_month: 200,
    vault_storage_gb: 50,
    ai_tokens_monthly: 1000000,
    max_users: 30,
    features: ["Multi-empresa (Filiais)", "API Access", "White-label Básico"],
  },
  enterprise: {
    monthly_documents: 999999,
    signatures_per_month: 999999,
    vault_storage_gb: 500,
    ai_tokens_monthly: 10000000,
    max_users: 999,
    features: ["SLA 99.9%", "Gerente de Conta", "Custom Blueprints"],
  },
};
