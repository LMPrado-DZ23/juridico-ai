import { z } from "zod";

const RoleSchema = z.enum(["defesa", "critico", "avaliador", "auditor"]);

const ProviderModelSchema = z
  .object({
    id: z.string(),
    nome: z.string(),
    autorizado: z.boolean(),
  })
  .passthrough();

const ProviderSchema = z
  .object({
    id: z.string(),
    nome: z.string(),
    oficial: z.boolean(),
    modelos: z.array(ProviderModelSchema),
  })
  .passthrough();

export const ProvidersResponseSchema = z
  .object({ provedores: z.array(ProviderSchema) })
  .passthrough();

const DebateReferenceSchema = z
  .object({
    id: z.string(),
    descricao: z.string(),
    fonte: z.string().nullable().optional(),
    versao: z.string().nullable().optional(),
    pagina: z.number().int().positive().nullable().optional(),
    estadoValidador: z.string().nullable().optional(),
  })
  .passthrough();

const DebateMessageSchema = z
  .object({
    id: z.string(),
    rodada: z.number().int().positive(),
    papel: RoleSchema,
    provedor: z.string().nullable().optional(),
    modeloSolicitado: z.string().nullable().optional(),
    modeloRetornado: z.string().nullable().optional(),
    justificativa: z.string().nullable().optional(),
    resultado: z.string().nullable().optional(),
    argumentos: z.array(z.string()).nullable().optional(),
    objecoes: z.array(z.string()).nullable().optional(),
    respostas: z.array(z.string()).nullable().optional(),
    referencias: z.array(DebateReferenceSchema).nullable().optional(),
    tokens: z.number().nonnegative().nullable().optional(),
    custoReais: z.number().nonnegative().nullable().optional(),
    duracaoMs: z.number().nonnegative().nullable().optional(),
    criadoEm: z.string().nullable().optional(),
  })
  .passthrough();

const InterventionSchema = z
  .object({
    id: z.string(),
    instrucao: z.string(),
    autor: z.string().nullable().optional(),
    versao: z.union([z.string(), z.number()]).nullable().optional(),
    criadoEm: z.string().nullable().optional(),
    teseDescartada: z.string().nullable().optional(),
    justificativaDescarte: z.string().nullable().optional(),
  })
  .passthrough();

export const DebateSessionSchema = z
  .object({
    id: z.string(),
    status: z.string(),
    modo: z.string().nullable().optional(),
    rodadasMax: z.number().int().positive().nullable().optional(),
    tetoTokens: z.number().nonnegative().nullable().optional(),
    tetoReais: z.number().nonnegative().nullable().optional(),
    tokensConsumidos: z.number().nonnegative().nullable().optional(),
    custoReais: z.number().nonnegative().nullable().optional(),
    duracaoMs: z.number().nonnegative().nullable().optional(),
    versoesFontes: z
      .array(z.object({ fonte: z.string(), versao: z.string() }).passthrough())
      .nullable()
      .optional(),
    mensagens: z.array(DebateMessageSchema).nullable().optional(),
    intervencoes: z.array(InterventionSchema).nullable().optional(),
    controles: z
      .object({
        pausar: z.boolean().optional(),
        retomar: z.boolean().optional(),
        cancelar: z.boolean().optional(),
      })
      .nullable()
      .optional(),
  })
  .passthrough();

export const DebateSessionResponseSchema = DebateSessionSchema.nullable();

export type Provider = z.infer<typeof ProviderSchema>;
export type DebateSession = z.infer<typeof DebateSessionSchema>;
