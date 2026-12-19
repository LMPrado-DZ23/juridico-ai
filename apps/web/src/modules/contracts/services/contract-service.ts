import { supabase } from "@/integrations/supabase/client";
import {
  Contract,
  ContractTemplate,
  ContractHistory,
  ContractFilters,
  ContractCreateData,
} from "../types";
import { getLogger } from "@/services/logger";

const logger = getLogger("ContractService");

export const contractService = {
  async listContracts(filters: ContractFilters = {}): Promise<Contract[]> {
    try {
      let query = supabase
        .from("contracts")
        .select(
          `
          *,
          client:clients(id, name),
          process:processes(id, title, process_number),
          template:contract_templates(id, name)
        `,
        )
        .is("deleted_at", null);

      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%`);
      }

      if (filters.status) query = query.eq("status", filters.status);
      if (filters.client_id) query = query.eq("client_id", filters.client_id);

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      return data as unknown as Contract[];
    } catch (err) {
      logger.error("Error listing contracts", { error: err, filters });
      throw err;
    }
  },

  async getContract(id: string): Promise<Contract | null> {
    const { data, error } = await supabase
      .from("contracts")
      .select(
        `
        *,
        client:clients(id, name),
        process:processes(id, title, process_number),
        template:contract_templates(id, name)
      `,
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as unknown as Contract;
  },

  async listTemplates(): Promise<ContractTemplate[]> {
    const { data, error } = await supabase
      .from("contract_templates")
      .select("*")
      .is("deleted_at", null)
      .order("name");

    if (error) throw error;
    return data;
  },

  async getHistory(contractId: string): Promise<ContractHistory[]> {
    const { data, error } = await supabase
      .from("contract_history")
      .select(
        `
        *,
        created_by_user:users(full_name)
      `,
      )
      .eq("contract_id", contractId)
      .order("version", { ascending: false });

    if (error) throw error;
    return data as unknown as ContractHistory[];
  },

  async createContract(data: ContractCreateData): Promise<Contract> {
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

    const payload = {
      ...data,
      client_id: data.client_id || null,
      process_id: data.process_id || null,
      template_id: data.template_id || null,
      company_id: profile.company_id,
      version: 1,
    };

    const { data: contract, error } = await supabase
      .from("contracts")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;

    // History is automatically created by DB Trigger in migration
    return contract as unknown as Contract;
  },

  async updateContract(
    id: string,
    data: Partial<ContractCreateData> & { version?: number },
  ): Promise<Contract> {
    const { data: updatedContract, error } = await supabase
      .from("contracts")
      .update(data)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return updatedContract as unknown as Contract;
  },

  async processTemplate(content: string, vars: Record<string, string>): Promise<string> {
    let processed = content;
    Object.entries(vars).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(`{{${key}}}`, "g"), value || "");
    });
    return processed;
  },

  async deleteContract(id: string): Promise<void> {
    const { error } = await supabase
      .from("contracts")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
  },
};
