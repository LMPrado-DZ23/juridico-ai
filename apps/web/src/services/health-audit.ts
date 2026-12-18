import { supabase } from "@/integrations/supabase/client";

export async function checkSystemHealth() {
  const errors = [];
  
  try {
    // 1. Auth Health check
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      console.warn("[Health] No active session found.");
    }

    // 2. Database Connectivity check
    const { error: dbError } = await supabase.from('core_subscription_plans').select('count', { count: 'exact', head: true });
    if (dbError) {
      errors.push({ component: 'Database', error: dbError.message });
    }

    // 3. AI Gateway Health check ( Sofia RAG )
    try {
      const { error: aiError } = await supabase.functions.invoke('sofia-rag-engine', {
        body: { query: 'ping', company_id: 'health-check' }
      });
      // A status 400 is expected without valid company_id but confirms the function is alive
      if (aiError && !aiError.message.includes('400') && !aiError.message.includes('401')) {
        errors.push({ component: 'AI Gateway', error: aiError.message });
      }
    } catch (e) {
      // AI probe failed
    }

    // 4. Storage Connectivity
    const { error: storageError } = await supabase.storage.listBuckets();
    if (storageError) {
       errors.push({ component: 'Storage', error: storageError.message });
    }

  } catch (fatal: any) {
    errors.push({ component: 'System', error: fatal?.message || "Unknown fatal error" });
  }

  return {
    status: errors.length === 0 ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    errors,
    version: '1.2.0-PROD'
  };
}
