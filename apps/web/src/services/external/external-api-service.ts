import { z } from "zod";
import { apiRequest } from "@/services/api-client";

export const ViaCepSchema = z.object({
  cep: z.string(),
  logradouro: z.string(),
  complemento: z.string(),
  bairro: z.string(),
  localidade: z.string(),
  uf: z.string(),
  ibge: z.string(),
  gia: z.string(),
  ddd: z.string(),
  siafi: z.string(),
  erro: z.boolean().optional(),
});
export type ViaCepResponse = z.infer<typeof ViaCepSchema>;
const CnpjSchema = z.object({
  razao_social: z.string().optional(),
  nome: z.string().optional(),
  nome_fantasia: z.string().optional(),
  fantasia: z.string().optional(),
  email: z.string().optional(),
  telefone: z.string().optional(),
  logradouro: z.string().optional(),
  numero: z.string().optional(),
  bairro: z.string().optional(),
  municipio: z.string().optional(),
  uf: z.string().optional(),
  cep: z.string().optional(),
});
export type BrasilApiCnpjResponse = z.infer<typeof CnpjSchema>;

// Rotas propostas, ainda dependentes de contrato no servidor.
export const externalApiService = {
  async fetchViaCep(cep: string): Promise<ViaCepResponse | null> {
    const value = cep.replace(/\D/g, "");
    if (value.length !== 8) return null;
    const result = await apiRequest(`/api/v1/consultas/cep/${value}`, { schema: ViaCepSchema });
    return result.erro ? null : result;
  },
  async fetchCnpj(cnpj: string): Promise<BrasilApiCnpjResponse | null> {
    const value = cnpj.replace(/\D/g, "");
    if (value.length !== 14) return null;
    return apiRequest(`/api/v1/consultas/cnpj/${value}`, { schema: CnpjSchema });
  },
  async fetchProcessData(processNumber: string): Promise<{
    title?: string;
    court?: string;
    court_branch?: string;
    area?: string;
    value?: number;
    summary?: string;
  }> {
    // A ingestão legada não tem contrato tipado com a API do piloto.
    void processNumber;
    throw new Error("Consulta de processo indisponível até a integração com a API.");
  },
};
