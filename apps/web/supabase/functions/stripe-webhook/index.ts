import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", { apiVersion: "2023-10-16" });
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  if (!webhookSecret) {
    console.error("[stripe-webhook] STRIPE_WEBHOOK_SECRET não configurado");
    return new Response("Webhook não configurado", { status: 500 });
  }
  if (!signature) {
    return new Response("Assinatura ausente", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
  } catch (err: any) {
    console.error("[stripe-webhook] signature error", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status !== "paid") {
        console.log(
          "[stripe-webhook] checkout.session.completed ignorado: payment_status=",
          session.payment_status,
        );
        return new Response(JSON.stringify({ received: true, skipped: true }), { status: 200 });
      }
      const meta = session.metadata || {};
      if (meta.companyId && meta.planId) {
        await supabase.from("core_subscriptions").upsert(
          {
            company_id: meta.companyId,
            plan_id: meta.planId,
            status: "active",
            billing_cycle: meta.billingCycle || "monthly",
            external_subscription_id: session.subscription as string,
            external_customer_id: session.customer as string,
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(
              Date.now() + (meta.billingCycle === "yearly" ? 365 : 30) * 86400000,
            ).toISOString(),
          },
          { onConflict: "company_id" },
        );

        await supabase.from("core_subscription_events").insert({
          company_id: meta.companyId,
          event_type: "checkout_completed",
          payload: { sessionId: session.id, planId: meta.planId },
        });
      }
    } else if (
      event.type === "customer.subscription.deleted" ||
      event.type === "customer.subscription.updated"
    ) {
      const sub = event.data.object as Stripe.Subscription;
      const meta = sub.metadata || {};
      if (meta.companyId) {
        await supabase
          .from("core_subscriptions")
          .update({
            status: sub.status === "active" ? "active" : "cancelled",
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
          })
          .eq("company_id", meta.companyId);
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err: any) {
    console.error("[stripe-webhook] handler error", err);
    return new Response(`Handler Error: ${err.message}`, { status: 500 });
  }
});
