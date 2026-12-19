import { supabase } from "@/integrations/supabase/client";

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

  async log(level: "INFO" | "WARN" | "ERROR" | "FATAL", message: string, context: any = {}) {
    const timestamp = new Date().toISOString();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    let companyId = (session?.user as any)?.user_metadata?.company_id || null;

    if (userId && !companyId) {
      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", userId)
        .single();
      companyId = profile?.company_id || null;
    }

    const payload = {
      timestamp,
      level,
      message,
      context,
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

  info(msg: string, ctx?: any) {
    this.log("INFO", msg, ctx);
  }
  warn(msg: string, ctx?: any) {
    this.log("WARN", msg, ctx);
  }
  error(msg: string, ctx?: any) {
    this.log("ERROR", msg, ctx);
  }
}

export const logger = ProductionLogger.getInstance();
