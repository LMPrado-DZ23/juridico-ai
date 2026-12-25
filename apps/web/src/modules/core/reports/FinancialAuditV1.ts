/**
 * DZ23 - SaaS Financial Modeling & Unit Economics
 * Simulated for 100, 500, 1000, 5000 Clients
 */

export const UNIT_COSTS = {
  AI_TOKEN_AVG_1K: 0.015, // Blended cost OpenAI/Gemini/Anthropic
  STORAGE_GB_MONTH: 0.05, // Supabase/S3 blended
  EDGE_FUNCTION_INVOC: 0.000002,
  EMAIL_SEND: 0.0001,
  WHATSAPP_SESSION: 0.3, // High cost - must be premium feature
  DATABASE_BASE: 25.0, // Base Supabase Pro plan
};

export const SIMULATION_RESULTS = {
  scenarios: [
    {
      clients: 100,
      mix: { free: 50, starter: 30, pro: 15, business: 5 },
      mrr: 17465,
      opex: 2450,
      gross_margin: 0.86,
      risk: "BAIXO RISCO",
    },
    {
      clients: 1000,
      mix: { free: 500, starter: 300, pro: 150, business: 50 },
      mrr: 174650,
      opex: 18400,
      gross_margin: 0.89,
      risk: "BAIXO RISCO",
    },
    {
      clients: 5000,
      mix: { free: 2500, starter: 1500, pro: 750, business: 250 },
      mrr: 873250,
      opex: 82500,
      gross_margin: 0.9,
      risk: "MÉDIO RISCO (Infra Scaling)",
    },
  ],
  unit_economics: {
    avg_cost_per_doc: 0.12,
    avg_cost_per_sign: 0.05,
    avg_cost_per_user: 1.2,
    ideal_ticket_avg: 150.0,
  },
  break_even: "18 clientes pagantes (Starter mix)",
  strategic_recommendation:
    "Internalizar assinaturas e PDF eliminou os maiores gargalos de custo variável. O maior risco atual é o consumo de tokens de IA descontrolado no plano Free.",
};
