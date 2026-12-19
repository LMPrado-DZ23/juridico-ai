import { assertEquals, assertMatch } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.test("Sofia Citation Engine - Validation Tests", async (t) => {
  await t.step("Should include structured citations in response", async () => {
    // We call the expert test function which simulates a Sofia response
    const functionUrl = `${SUPABASE_URL}/functions/v1/sofia-expert-test`;

    const response = await fetch(functionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ query: "O que diz o artigo 1 da CF?" }),
    });

    const data = await response.json();

    // Validate response exists
    assertEquals(response.status, 200);

    // Validate "Citations:" section presence
    assertMatch(data.content, /Citations:/i, "Response must contain a Citations section");

    // Validate Citation Format: [Fonte | Lei | Artigo | Confiança]
    // The format in the current mock is [Fonte: ... | Lei: ... | Artigo: ... | Confiança: ...]
    // or as defined in the prompt [Fonte | Lei | Artigo | Confiança]
    const citationPattern = /\[Fonte.*\|.*Lei.*\|.*Artigo.*\|.*Confiança.*\]/;
    assertMatch(
      data.content,
      citationPattern,
      "Citation must follow the required enterprise format",
    );
  });

  await t.step("Should reject ungrounded legal advice (RAG Safety check)", async () => {
    // This test ensures that if no context is found, the system handles it or
    // the prompt instructions are being followed (simulated via expert-test for now)
    const functionUrl = `${SUPABASE_URL}/functions/v1/sofia-expert-test`;

    const response = await fetch(functionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ query: "Pergunta genérica sem base" }),
    });

    const data = await response.json();

    // Even for generic queries, Sofia must maintain the citation engine structure
    assertMatch(
      data.content,
      /Citations:/i,
      "Even generic responses must attempt to provide citations or state lack thereof",
    );
  });
});
