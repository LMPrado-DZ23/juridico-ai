import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { assertEquals, assertExists } from "https://deno.land/std@0.168.0/testing/asserts.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

Deno.test("Sofia RAG Engine - Baseline Test", async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  
  const testQuery = "Quais são os fundamentos da República Federativa do Brasil?";
  
  // Use a mock company id if needed, or null
  const { data, error } = await supabase.functions.invoke("sofia-rag-engine", {
    body: {
      query: testQuery,
      agent_code: "sofia_legal",
      company_id: "00000000-0000-0000-0000-000000000001" 
    }
  });

  if (error) {
    console.error("Function error:", error);
    throw error;
  }

  assertExists(data.content, "Response content should exist");
  assertExists(data.metadata, "Metadata should exist");
  
  const content = data.content.toLowerCase();
  const foundGrounding = content.includes("soberania") || 
                         content.includes("cidadania") || 
                         content.includes("dignidade") ||
                         content.includes("constituição");
  
  assertEquals(foundGrounding, true, "Sofia response should contain constitutional foundations");
  console.log("Sofia response:", data.content);
});

Deno.test("Sofia RAG Engine - Citation Check", async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  
  const testQuery = "Como é definida a LGPD no Brasil?";
  
  const { data, error } = await supabase.functions.invoke("sofia-rag-engine", {
    body: {
      query: testQuery,
      agent_code: "sofia_legal",
      company_id: "00000000-0000-0000-0000-000000000001"
    }
  });

  if (error) throw error;
  
  // Checking for citations or legal mentions
  const hasCitationPattern = data.content.includes("Lei") || 
                            data.content.includes("Art.") ||
                            data.content.includes("LGPD");
                            
  assertEquals(hasCitationPattern, true, "Sofia response should have citations or references to laws");
});
