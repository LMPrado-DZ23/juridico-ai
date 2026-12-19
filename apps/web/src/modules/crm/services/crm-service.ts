import { supabase } from "@/integrations/supabase/client";
import { Client, ClientTimeline, ClientFilters, ClientFormData } from "../types";
import type { Json } from "@/integrations/supabase/types";
import { getLogger } from "@/services/logger";

const logger = getLogger("CRMService");

export const crmService = {
  async listClients(filters: ClientFilters = {}): Promise<Client[]> {
    try {
      let query = supabase
        .from("clients")
        .select(
          `
          *,
          legal_entity:legal_entities(*),
          tags:client_tags(*)
        `,
        )
        .is("deleted_at", null);

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
      }

      if (filters.status) {
        query = query.eq("status", filters.status);
      }

      if (filters.category) {
        query = query.eq("category", filters.category);
      }

      const { data, error } = await query.order("name");

      if (error) throw error;
      return data as unknown as Client[];
    } catch (err) {
      logger.error("Error listing clients", { error: err, filters });
      throw err;
    }
  },

  async getClient(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from("clients")
      .select(
        `
        *,
        legal_entity:legal_entities(*),
        tags:client_tags(*)
      `,
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as unknown as Client;
  },

  async getTimeline(clientId: string): Promise<ClientTimeline[]> {
    const { data, error } = await supabase
      .from("client_timeline")
      .select(
        `
        *,
        user:users(full_name)
      `,
      )
      .eq("client_id", clientId)
      .order("occurred_at", { ascending: false });

    if (error) throw error;
    return data as unknown as ClientTimeline[];
  },

  async createClient(formData: ClientFormData): Promise<Client> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized");

    const { data: profile } = await supabase
      .from("users")
      .select("company_id")
      .eq("id", user.id)
      .single();
    if (!profile) throw new Error("Company profile not found");

    const company_id = profile.company_id;

    // 1. Create Legal Entity
    const { data: legalEntity, error: leError } = await supabase
      .from("legal_entities")
      .insert({
        company_id,
        type: formData.type,
        cpf: formData.cpf,
        rg: formData.rg,
        birth_date: formData.birth_date,
        marital_status: formData.marital_status,
        occupation: formData.occupation,
        cnpj: formData.cnpj,
        legal_name: formData.legal_name,
        trade_name: formData.trade_name,
        state_registration: formData.state_registration,
        responsible_name: formData.responsible_name,
      })
      .select()
      .single();

    if (leError) throw leError;

    // 2. Create Client
    const { data: client, error: cError } = await supabase
      .from("clients")
      .insert({
        company_id,
        legal_entity_id: legalEntity.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        phone_celular: formData.phone_celular,
        phone_whatsapp: formData.phone_whatsapp,
        status: formData.status,
        category: formData.category,
        address: formData.address as Json,
      })
      .select()
      .single();

    if (cError) throw cError;

    return client as unknown as Client;
  },

  async updateClient(id: string, formData: Partial<ClientFormData>): Promise<Client> {
    const { data: clientData } = await supabase
      .from("clients")
      .select("legal_entity_id")
      .eq("id", id)
      .single();

    if (clientData?.legal_entity_id && (formData.type || formData.cpf || formData.cnpj)) {
      await supabase
        .from("legal_entities")
        .update({
          cpf: formData.cpf,
          rg: formData.rg,
          birth_date: formData.birth_date,
          marital_status: formData.marital_status,
          occupation: formData.occupation,
          cnpj: formData.cnpj,
          legal_name: formData.legal_name,
          trade_name: formData.trade_name,
          state_registration: formData.state_registration,
          responsible_name: formData.responsible_name,
        })
        .eq("id", clientData.legal_entity_id);
    }

    const { data: updatedClient, error } = await supabase
      .from("clients")
      .update({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        phone_celular: formData.phone_celular,
        phone_whatsapp: formData.phone_whatsapp,
        status: formData.status,
        category: formData.category,
        address: formData.address as Json,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return updatedClient as unknown as Client;
  },

  async deleteClient(id: string): Promise<void> {
    const { error } = await supabase
      .from("clients")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
  },
};
