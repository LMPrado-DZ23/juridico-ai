import { supabase } from "./src/integrations/supabase/client";

async function seedRealData() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: profile } = await supabase
    .from("users")
    .select("company_id")
    .eq("id", user.id)
    .single();
  if (!profile) return;

  const company_id = profile.company_id;

  // 1. Create a real client
  const { data: legalEntity } = await supabase
    .from("legal_entities")
    .insert({
      company_id,
      type: "individual",
      cpf: "123.456.789-00",
      full_name: "João Silva Auditado",
    })
    .select()
    .single();

  const { data: client } = await supabase
    .from("clients")
    .insert({
      company_id,
      legal_entity_id: legalEntity.id,
      name: "João Silva Auditado",
      email: "joao.auditado@example.com",
      status: "active",
      category: "Cliente",
    })
    .select()
    .single();

  console.log("Client created:", client.id);

  // 2. Create a real process
  const { data: process } = await supabase
    .from("processes")
    .insert({
      company_id,
      client_id: client.id,
      process_number: "5001234-88.2026.8.26.0001",
      title: "Ação de Cobrança Indevida",
      court: "Tribunal de Justiça de SP",
      status: "active",
      stage: "Conhecimento",
      nature: "Cível",
    })
    .select()
    .single();

  console.log("Process created:", process.id);

  // 3. Create a financial transaction (fee)
  await supabase.from("financial_transactions").insert({
    company_id,
    client_id: client.id,
    process_id: process.id,
    description: "Honorários Iniciais - Processo Auditado",
    amount: 1500.0,
    type: "income",
    category: "Honorários",
    status: "pending",
    due_date: new Date().toISOString(),
  });

  console.log("Seed complete.");
}

seedRealData();
