import { supabase } from "@/integrations/supabase/client";

export const auditService = {
  async runProductionAudit() {
    console.log("Running comprehensive production audit...");
    
    // 1. Check RLS status for critical tables
    const tables = ['companies', 'users', 'processes', 'financial_transactions', 'ai_messages'];
    const rlsAudit = await Promise.all(tables.map(async (table) => {
      const { data, error } = await supabase.rpc('check_rls_enabled', { table_name: table });
      return { table, status: error ? 'error' : (data ? 'verified' : 'failed') };
    }));

    // 2. Check Edge Function health
    const { data: health, error: healthError } = await supabase.functions.invoke('production-audit-check', {
      body: { action: 'health_check' }
    });

    // 3. Telemetry validation
    const { data: logs } = await supabase.from('core_audit_logs').select('id').limit(1);

    return {
      rls: rlsAudit,
      functions: healthError ? 'degraded' : health.status,
      telemetry: logs && logs.length > 0 ? 'active' : 'inactive',
      timestamp: new Date().toISOString()
    };
  }
};
