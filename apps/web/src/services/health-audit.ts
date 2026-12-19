import { supabase } from "@/integrations/supabase/client";

export async function checkSystemHealth() {
  const errors = [];

  try {
    // 1. Auth Health check
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      console.warn("[Health] No active session found.");
    }

    // 2. AI Gateway Health check ( Sofia RAG )
    try {
      const { error: aiError } = await supabase.functions.invoke("sofia-rag-engine", {
        body: { query: "ping", company_id: "health-check" },
      });
      // A status 400 is expected without valid company_id but confirms the function is alive
      if (aiError && !aiError.message.includes("400") && !aiError.message.includes("401")) {
        errors.push({ component: "AI Gateway", error: aiError.message });
      }
    } catch (e) {
      // AI probe failed
    }

    // 3. Storage Connectivity
    const { error: storageError } = await supabase.storage.listBuckets();
    if (storageError) {
      errors.push({ component: "Storage", error: storageError.message });
    }
  } catch (fatal: unknown) {
    errors.push({
      component: "System",
      error: fatal instanceof Error ? fatal.message : "Unknown fatal error",
    });
  }

  return {
    status: errors.length === 0 ? "healthy" : "unhealthy",
    timestamp: new Date().toISOString(),
    errors,
    version: "1.2.0-PROD",
  };
}
