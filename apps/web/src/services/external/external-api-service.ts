import { supabase } from "@/integrations/supabase/client";
import { getLogger } from "@/services/logger";

const logger = getLogger("ExternalApiService");

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

export interface BrasilApiCnpjResponse {
  razao_social?: string;
  nome?: string;
  nome_fantasia?: string;
  fantasia?: string;
  email?: string;
  telefone?: string;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  municipio?: string;
  uf?: string;
  cep?: string;
}

export const externalApiService = {
  /**
   * Consulta inteligente com Cache e Fallback
   */
  async fetchViaCep(cep: string): Promise<ViaCepResponse | null> {
    const cleanCep = cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) return null;

    try {
      const { data: cached } = await supabase
        .from("legal_search_cache")
        .select("response_data")
        .eq("source_type", "ViaCEP")
        .contains("query_params", { cep: cleanCep })
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();

      if (cached) return cached.response_data as unknown as ViaCepResponse;

      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        logger.warn("CEP não encontrado", { cep: cleanCep });
        return null;
      }

      await supabase.from("legal_search_cache").insert({
        source_type: "ViaCEP",
        query_params: { cep: cleanCep },
        response_data: data,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

      return data;
    } catch (error) {
      logger.error("Erro ao buscar ViaCEP", { error, cep: cleanCep });
      return null;
    }
  },

  async fetchBrasilApi(type: "cep" | "cnpj" | "bank" | "ddd", value: string) {
    try {
      const response = await fetch(`https://brasilapi.com.br/api/${type}/v1/${value}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      logger.error(`Erro BrasilAPI ${type}`, { error, value });
      return null;
    }
  },

  async fetchCnpj(cnpj: string): Promise<BrasilApiCnpjResponse | null> {
    const cleanCnpj = cnpj.replace(/\D/g, "");
    if (cleanCnpj.length !== 14) return null;
    const data = (await this.fetchBrasilApi("cnpj", cleanCnpj)) as BrasilApiCnpjResponse | null;
    if (data) return data;
    return null;
  },

  async fetchProcessData(processNumber: string) {
    logger.info("Buscando dados do processo", { processNumber });
    const { data, error } = await supabase.functions.invoke("legal-data-ingestion", {
      body: { action: "lookup_process", number: processNumber },
    });
    if (error) throw error;
    return data;
  },
};
