import { z } from "zod";
import { CitationStateSchema } from "@dz23/contracts";

const EstadoMatrizSchema = z.enum([
  "documentado",
  "alegado",
  "inferido",
  "contraditorio",
  "ausente",
]);

export const EstadoCitacaoSchema = CitationStateSchema;
export type EstadoCitacao = z.infer<typeof EstadoCitacaoSchema>;

const CelulaMatrizSchema = z
  .object({
    alegacao_id: z.string(),
    prova_id: z.string(),
    estado: EstadoMatrizSchema,
    justificativa: z.string().nullable().optional(),
    fonte: z.string().nullable().optional(),
    pagina: z.number().int().positive().nullable().optional(),
    versao: z.string().nullable().optional(),
  })
  .passthrough();

const CitacaoSchema = z
  .object({
    id: z.string(),
    texto: z.string(),
    fonte: z.string().nullable().optional(),
    pagina: z.number().int().positive().nullable().optional(),
    versao: z.string().nullable().optional(),
    estado: EstadoCitacaoSchema,
    motivo: z.string().nullable().optional(),
  })
  .passthrough();

export const MatrizPayloadSchema = z
  .object({
    alegacoes: z.array(z.object({ id: z.string(), texto: z.string() }).passthrough()),
    provas: z.array(
      z
        .object({
          id: z.string(),
          titulo: z.string(),
          peca: z.string().nullable().optional(),
          fase: z.string().nullable().optional(),
        })
        .passthrough(),
    ),
    celulas: z.array(CelulaMatrizSchema),
    citacoes: z.array(CitacaoSchema).optional(),
    escopo_busca: z.string().nullable().optional(),
    autos_incompletos: z.string().nullable().optional(),
  })
  .passthrough();

export const ValidatorResultSchema = z
  .object({
    estado: EstadoCitacaoSchema,
    motivo: z.string().nullable().optional(),
    checks: z.record(z.string(), z.string()).optional(),
  })
  .passthrough();

const ResultadoPesquisaSchema = z
  .object({
    id: z.string(),
    titulo: z.string(),
    tribunal: z.string().nullable().optional(),
    data: z.string().nullable().optional(),
    vigencia: z.string().nullable().optional(),
    fonte: z.string().nullable().optional(),
    cobertura: z.string().nullable().optional(),
    licenca: z.string().nullable().optional(),
    atualizacao: z.string().nullable().optional(),
    trecho: z.string().nullable().optional(),
  })
  .passthrough();

export const PesquisaResponseSchema = z
  .object({ resultados: z.array(ResultadoPesquisaSchema) })
  .passthrough();

export type ResultadoPesquisa = z.infer<typeof ResultadoPesquisaSchema>;
