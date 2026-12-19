import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

/**
 * Enterprise Production Logger
 * Pipes logs to structured telemetry and handles context enrichment
 */
class ProductionLogger {
  private static instance: ProductionLogger;

  private constructor() {}

  static getInstance() {
    if (!ProductionLogger.instance) {
      ProductionLogger.instance = new ProductionLogger();
    }
    return ProductionLogger.instance;
  }

  async log(level: "INFO" | "WARN" | "ERROR" | "FATAL", message: string, context: unknown = {}) {
    const timestamp = new Date().toISOString();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    let companyId = (session?.user?.user_metadata?.company_id as string | null | undefined) ?? null;

    if (userId && !companyId) {
      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", userId)
        .single();
      companyId = profile?.company_id || null;
    }

    const serializableContext: Json = (() => {
      try {
        return JSON.parse(JSON.stringify(context)) as Json;
      } catch {
        return String(context);
      }
    })();

    const payload = {
      timestamp,
      level,
      message,
      context: serializableContext,
      user_id: userId,
      url: window.location.href,
      user_agent: navigator.userAgent,
    };

    // Console output for dev-tools observability
    const colorMap = {
      INFO: "color: #3b82f6",
      WARN: "color: #f59e0b",
      ERROR: "color: #ef4444",
      FATAL: "background: #ef4444; color: white; padding: 2px 4px",
    };

    console.log(`%c[${level}] %c${message}`, colorMap[level], "color: inherit", context);

    if (!userId || !companyId) return;

    // Backend persistent logging for production auditing
    try {
      await supabase.from("core_audit_logs").insert({
        company_id: companyId,
        user_id: userId || null,
        entity_type: "system_log",
        entity_id: crypto.randomUUID(),
        action: level.toLowerCase(),
        new_data: payload,
      });
    } catch (e) {
      // Fail-silent on backup log to prevent infinite recursion
    }
  }

  info(msg: string, ctx?: unknown) {
    this.log("INFO", msg, ctx);
  }
  warn(msg: string, ctx?: unknown) {
    this.log("WARN", msg, ctx);
  }
  error(msg: string, ctx?: unknown) {
    this.log("ERROR", msg, ctx);
  }
}

export const logger = ProductionLogger.getInstance();
