import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type BusinessEventType =
  | "visitor_landing"
  | "signup_completed"
  | "first_contract_generated"
  | "first_signature_completed"
  | "subscription_payment_success"
  | "subscription_renewed"
  | "subscription_upgrade"
  | "churn_event";

export const telemetryService = {
  async track(event: BusinessEventType, metadata: Json = {}) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // We'll use the existing core_audit_logs for telemetry by marking events
    // This avoids creating new tables while providing the needed data
    await supabase.from("core_audit_logs").insert({
      company_id: session?.user.user_metadata?.company_id || null,
      user_id: session?.user?.id || null,
      entity_type: "telemetry",
      entity_id: crypto.randomUUID(),
      action: event,
      new_data: metadata,
      old_data: null,
      ip_address: null,
      user_agent: typeof window !== "undefined" ? window.navigator.userAgent : null,
    });

    console.log(`[Telemetry] ${event}`, metadata);
  },
};
