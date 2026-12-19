import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type TelemetryEvent = {
  module: string;
  action: string;
  user_id?: string;
  company_id?: string;
  metadata?: Json;
  status?: "success" | "error" | "warning";
  entity_type?: string;
  entity_id?: string;
};

export type FinOpsEvent = {
  provider: string;
  resource_type: string;
  quantity: number;
  cost_estimated?: number;
  company_id?: string;
  metadata?: Json;
};

export const telemetryService = {
  async logActivity(event: TelemetryEvent) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user.id)
        .single();

      if (!profile?.company_id) return;

      const { error } = await supabase.from("core_audit_logs").insert({
        user_id: user.id,
        company_id: profile.company_id,
        entity_type: event.entity_type || event.module,
        entity_id: event.entity_id || crypto.randomUUID(),
        action: event.action,
        new_data: {
          status: event.status || "success",
          metadata: event.metadata || {},
        },
        user_agent: typeof window !== "undefined" ? window.navigator.userAgent : null,
      });

      if (error) console.error("Telemetry Error:", error);
    } catch (err) {
      console.error("Telemetry Service Failed:", err);
    }
  },

  async logFinOps(event: FinOpsEvent) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user.id)
        .single();

      if (!profile?.company_id) return;

      const { error } = await supabase.from("finops_usage_logs").insert({
        company_id: profile.company_id,
        user_id: user.id,
        provider: event.provider || "unknown",
        resource_type: event.resource_type || "unknown",
        quantity: event.quantity || 0,
        cost_estimated: event.cost_estimated ?? 0,
        metadata: event.metadata || {},
      });

      if (error) console.error("FinOps Log Error:", error);
    } catch (err) {
      console.error("FinOps Service Failed:", err);
    }
  },
};
