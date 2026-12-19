import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY não configurada");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // SECURITY: verify JWT and derive companyId from the authenticated user.
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    if (!token)
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData?.user)
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    const { data: profile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", userData.user.id)
      .single();
    const companyId = profile?.company_id;
    if (!companyId)
      return new Response(JSON.stringify({ error: "No company" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    const { planId, billingCycle = "monthly" } = await req.json();
    if (!planId) throw new Error("planId obrigatório");

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    const { data: plan, error: planErr } = await supabase
      .from("core_subscription_plans")
      .select("*")
      .eq("id", planId)
      .single();
    if (planErr || !plan) throw new Error("Plano não encontrado");

    const price =
      billingCycle === "yearly" ? Number(plan.price_yearly) : Number(plan.price_monthly);
    if (price <= 0) throw new Error("Plano Free não requer checkout");

    const { data: company } = await supabase
      .from("companies")
      .select("id, name, stripe_customer_id")
      .eq("id", companyId)
      .maybeSingle();

    let customerId = company?.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        name: company?.name || "Cliente DZ23",
        metadata: { companyId },
      });
      customerId = customer.id;
      await supabase
        .from("companies")
        .update({ stripe_customer_id: customerId })
        .eq("id", companyId);
    }

    const origin = req.headers.get("origin") || "https://dz23juridico.com.br";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: `DZ23 Jurídico.IA — ${plan.name}`,
              description: `Plano ${plan.name} (${billingCycle === "yearly" ? "Anual" : "Mensal"})`,
            },
            unit_amount: Math.round(price * 100),
            recurring: { interval: billingCycle === "yearly" ? "year" : "month" },
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/configuracoes/planos?checkout=cancelled`,
      metadata: { companyId, planId, billingCycle },
      subscription_data: { metadata: { companyId, planId, billingCycle } },
      allow_promotion_codes: true,
    });

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err: any) {
    console.error("[stripe-checkout]", err);
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
