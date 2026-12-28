/**
 * Contratos versionados do domínio jurídico (Bloco 11).
 *
 * Este arquivo é a FONTE DOS CONTRATOS, não a fonte da verdade sobre o backend.
 * Nenhum endpoint aqui é tratado como existente: o registro marca cada operação
 * como "não verificada" até ser confrontada com a API FastAPI real.
 *
 * Regras que este módulo respeita:
 * - A API é responsável por autorização, estado, custo, MFA, upload e gravação.
 *   Não existe backend paralelo em Edge Functions para substituir o motor Python.
 * - Nenhuma função deste arquivo concede aprovação, liberação ou exportação.
 *   A avaliação de política é consultiva e serve só para exibição.
 * - Nada aqui simula sucesso: o resultado de indisponibilidade é explícito.
 * - Nenhum dado real: fixtures sintéticas só em testes identificados.
 */

import { z } from "zod";

import { MCP_READ_TOOLS, MCP_TOOL_METADATA, MCP_WRITE_TOOLS } from "./mcp-registry.generated";

export { MCP_READ_TOOLS, MCP_TOOL_METADATA, MCP_WRITE_TOOLS } from "./mcp-registry.generated";

export const CONTRACT_VERSION = "1.0.0" as const;

/* ------------------------------------------------------------------ */
/* Estados do validador — escritos pelo validador, nunca pelo modelo/UI */
/* ------------------------------------------------------------------ */

export const VALIDATOR_STATES = [
  "CONFIRMADA",
  "SUBSTITUÍVEL",
  "FORÇADA",
  "INEXISTENTE",
  "REVOGADA",
  "CONTRADITÓRIA",
  "INDISPONÍVEL",
  "NÃO CONFIRMADA",
] as const;

export const ValidatorStateSchema = z.enum(VALIDATOR_STATES);
export type ValidatorState = z.infer<typeof ValidatorStateSchema>;

/** Estado escrito pelo validador determinístico. `reason` é obrigatório quando o estado não é CONFIRMADA. */
export const ValidatorResultSchema = z.object({
  state: ValidatorStateSchema,
  reason: z.string().min(1).nullable(),
  checkedAt: z.string(),
  validatorVersion: z.string().min(1),
  source: z.string().min(1).nullable(),
  page: z.number().int().nonnegative().nullable(),
  excerptHash: z.string().min(1).nullable(),
});
export type ValidatorResult = z.infer<typeof ValidatorResultSchema>;

/* ------------------------------------------------------------------ */
/* Caso, inventário, trecho, prova, citação                            */
/* ------------------------------------------------------------------ */

export const CaseSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  cnj: z.string().min(1).nullable(),
  court: z.string().min(1).nullable(),
  phase: z.string().min(1).nullable(),
  secrecy: z.enum(["PUBLICO", "SEGREDO_DE_JUSTICA"]),
  factsDate: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Case = z.infer<typeof CaseSchema>;

export const InventoryItemSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  pieceId: z.string().min(1).nullable(),
  documentId: z.string().min(1).nullable(),
  fileName: z.string().min(1),
  pageCount: z.number().int().nonnegative().nullable(),
  ocrStatus: z.enum(["PENDENTE", "PROCESSANDO", "CONCLUIDO", "FALHOU", "INDISPONIVEL"]),
  completeness: z.enum(["COMPLETO", "INCOMPLETO", "DESCONHECIDO"]),
  source: z.string().min(1),
  license: z.string().min(1).nullable(),
  updatedAt: z.string(),
});
export type InventoryItem = z.infer<typeof InventoryItemSchema>;

export const ExcerptSchema = z.object({
  id: z.string().min(1),
  documentId: z.string().min(1),
  page: z.number().int().nonnegative(),
  startOffset: z.number().int().nonnegative(),
  endOffset: z.number().int().nonnegative(),
  text: z.string().min(1),
  hash: z.string().min(1),
  version: z.string().min(1),
});
export type Excerpt = z.infer<typeof ExcerptSchema>;

export const CLAIM_STATES = [
  "DOCUMENTADO",
  "ALEGADO",
  "INFERIDO",
  "CONTRADITORIO",
  "AUSENTE",
] as const;

export const EvidenceSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  claim: z.string().min(1),
  claimState: z.enum(CLAIM_STATES),
  justification: z.string().min(1),
  justificationReviewedAt: z.string().nullable(),
  excerptId: z.string().min(1).nullable(),
  source: z.string().min(1).nullable(),
  page: z.number().int().nonnegative().nullable(),
  version: z.string().min(1).nullable(),
  validator: ValidatorResultSchema.nullable(),
});
export type Evidence = z.infer<typeof EvidenceSchema>;

export const CitationSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  kind: z.enum(["LEGISLACAO", "PRECEDENTE", "DOCUMENTO", "DOUTRINA"]),
  reference: z.string().min(1),
  source: z.string().min(1).nullable(),
  page: z.number().int().nonnegative().nullable(),
  excerptId: z.string().min(1).nullable(),
  validityAt: z.string().nullable(),
  modulation: z.string().nullable(),
  overruled: z.boolean().nullable(),
  validator: ValidatorResultSchema.nullable(),
  humanRelease: z
    .object({
      releasedBy: z.string().min(1),
      justification: z.string().min(1),
      mfaEventId: z.string().min(1),
      manifestId: z.string().min(1),
      releasedAt: z.string(),
    })
    .nullable(),
});
export type Citation = z.infer<typeof CitationSchema>;

/* ------------------------------------------------------------------ */
/* Debate                                                             */
/* ------------------------------------------------------------------ */

export const DEBATE_ROLES = ["DEFESA", "CRITICO", "AVALIADOR", "AUDITOR"] as const;
export type DebateRole = (typeof DEBATE_ROLES)[number];

export const DebateParticipantSchema = z.object({
  role: z.enum(DEBATE_ROLES),
  provider: z.string().min(1),
  requestedModel: z.string().min(1),
  returnedModel: z.string().min(1).nullable(),
  modelDivergence: z.boolean(),
  tokensUsed: z.number().int().nonnegative().nullable(),
  costBrl: z.number().nonnegative().nullable(),
  durationMs: z.number().int().nonnegative().nullable(),
  sourceVersions: z.array(z.string()).default([]),
});
export type DebateParticipant = z.infer<typeof DebateParticipantSchema>;

export const DebateSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  mode: z.enum(["DEBATER_PROCESSO", "ESTRESSAR_TESE"]),
  state: z.enum([
    "PENDENTE",
    "EM_ANDAMENTO",
    "PAUSADO",
    "CONCLUIDO",
    "CANCELADO",
    "FALHOU",
    "INDISPONIVEL",
  ]),
  maxRounds: z.number().int().min(1).max(3),
  roundsDone: z.number().int().nonnegative(),
  tokenCeiling: z.number().int().positive().nullable(),
  costCeilingBrl: z.number().positive().nullable(),
  measuredCostBrl: z.number().nonnegative().nullable(),
  participants: z.array(DebateParticipantSchema).min(1),
  arguments: z.array(
    z.object({
      round: z.number().int().positive(),
      role: z.enum(DEBATE_ROLES),
      text: z.string().min(1),
    }),
  ),
  objections: z.array(
    z.object({
      round: z.number().int().positive(),
      role: z.enum(DEBATE_ROLES),
      text: z.string().min(1),
    }),
  ),
  replies: z.array(
    z.object({
      round: z.number().int().positive(),
      role: z.enum(DEBATE_ROLES),
      text: z.string().min(1),
    }),
  ),
  references: z.array(
    z.object({ citationId: z.string().min(1), excerptId: z.string().min(1).nullable() }),
  ),
  humanInterventions: z.array(
    z.object({
      authorId: z.string().min(1),
      authorName: z.string().min(1),
      instruction: z.string().min(1),
      instructionVersion: z.string().min(1),
      recordedAt: z.string(),
    }),
  ),
  discardedDecisions: z.array(
    z.object({ summary: z.string().min(1), discardedAt: z.string(), by: z.string().min(1) }),
  ),
});
export type Debate = z.infer<typeof DebateSchema>;

/* ------------------------------------------------------------------ */
/* Decisão humana e manifesto                                          */
/* ------------------------------------------------------------------ */

export const HumanDecisionSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  draftId: z.string().min(1),
  draftVersion: z.string().min(1),
  canonicalTextHash: z.string().min(1),
  approvedHash: z.string().min(1),
  trailHash: z.string().min(1),
  lawyerId: z.string().min(1),
  lawyerName: z.string().min(1),
  oab: z.string().min(1),
  theses: z.array(z.string().min(1)),
  instruction: z.string().min(1),
  authorityLimitBrl: z.number().nonnegative(),
  policyVersion: z.string().min(1),
  mfaEventId: z.string().min(1),
  decidedAt: z.string(),
});
export type HumanDecision = z.infer<typeof HumanDecisionSchema>;

export const ManifestSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  draftId: z.string().min(1),
  draftVersion: z.string().min(1),
  canonicalTextHash: z.string().min(1),
  models: z.array(
    z.object({ role: z.string().min(1), provider: z.string().min(1), model: z.string().min(1) }),
  ),
  prompts: z.array(
    z.object({ id: z.string().min(1), version: z.string().min(1), hash: z.string().min(1) }),
  ),
  sources: z.array(
    z.object({ id: z.string().min(1), source: z.string().min(1), version: z.string().min(1) }),
  ),
  acceptances: z.array(z.object({ id: z.string().min(1), by: z.string().min(1), at: z.string() })),
  releases: z.array(
    z.object({
      citationId: z.string().min(1),
      justification: z.string().min(1),
      mfaEventId: z.string().min(1),
    }),
  ),
  trail: z.array(z.object({ eventId: z.string().min(1), at: z.string(), hash: z.string().min(1) })),
});
export type Manifest = z.infer<typeof ManifestSchema>;

/* ------------------------------------------------------------------ */
/* Custos                                                             */
/* ------------------------------------------------------------------ */

export const CostEntrySchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1).nullable(),
  userId: z.string().min(1).nullable(),
  tenantId: z.string().min(1),
  measuredBrl: z.number().nonnegative().nullable(),
  estimatedBrl: z.number().nonnegative().nullable(),
  pageBand: z.string().min(1).nullable(),
  referenceMonth: z.string().min(1),
  source: z.string().min(1),
});
export type CostEntry = z.infer<typeof CostEntrySchema>;

/** Conciliação mensal RQ-12: tolerância de ±10%. Sem medição e sem fatura, não há resultado. */
export const MonthlyReconciliationSchema = z.object({
  referenceMonth: z.string().min(1),
  measuredBrl: z.number().nonnegative().nullable(),
  invoiceBrl: z.number().nonnegative().nullable(),
  differencePercent: z.number().nullable(),
  withinTolerance: z.boolean().nullable(),
  tolerancePercent: z.literal(10),
});
export type MonthlyReconciliation = z.infer<typeof MonthlyReconciliationSchema>;

/* ------------------------------------------------------------------ */
/* MCP                                                                */
/* ------------------------------------------------------------------ */

export const MCP_EXECUTION_MODE = "OPERACIONAL" as const;
export const MCP_TENANT_SOURCE = "IDENTIDADE_AUTENTICADA" as const;

/** Nomes operacionais sincronizados com o TOOL_REGISTRY atual da API. */
export const McpToolNameSchema = z.union([z.enum(MCP_READ_TOOLS), z.enum(MCP_WRITE_TOOLS)]);
export type McpToolName = z.infer<typeof McpToolNameSchema>;

/**
 * Envelope de uma chamada MCP operacional.
 * Não existe tenantId no payload: o servidor deve derivá-lo da identidade/token.
 */
export const McpOperationRequestSchema = z
  .object({
    tool: McpToolNameSchema,
    input: z.record(z.string(), z.unknown()),
    idempotencyKey: z.string().min(1),
  })
  .strict();
export type McpOperationRequest = z.infer<typeof McpOperationRequestSchema>;

export const McpToolSchema = z
  .object({
    name: McpToolNameSchema,
    description: z.string().min(1),
    required_scope: z.string().min(1),
    write: z.boolean(),
    requires_human_approval: z.boolean(),
    kind: z.enum(["LEITURA", "ESCRITA_CONTROLADA"]),
    executionMode: z.string().min(1),
    tenantScoped: z.boolean(),
    approvalBoundary: z.string().min(1),
    scopes: z.array(z.string().min(1)).min(1),
    inputSchemaVersion: z.string().min(1),
    limits: z.object({
      maxItems: z.number().int().positive().nullable(),
      maxBytes: z.number().int().positive().nullable(),
    }),
    idempotent: z.boolean(),
    logsInputOutputHashes: z.boolean(),
  })
  .superRefine((tool, context) => {
    const metadata = MCP_TOOL_METADATA[tool.name];
    const expectedKind = metadata.write ? "ESCRITA_CONTROLADA" : "LEITURA";
    if (
      tool.kind !== expectedKind ||
      !tool.scopes.includes(metadata.requiredScope) ||
      tool.description !== metadata.description ||
      tool.required_scope !== metadata.requiredScope ||
      tool.write !== metadata.write ||
      tool.requires_human_approval !== metadata.requiresHumanApproval ||
      tool.executionMode !== metadata.executionMode ||
      tool.approvalBoundary !== metadata.approvalBoundary ||
      tool.inputSchemaVersion !== metadata.inputSchemaVersion ||
      tool.limits.maxItems !== metadata.limits.maxItems ||
      tool.limits.maxBytes !== metadata.limits.maxBytes ||
      tool.idempotent !== metadata.idempotent ||
      tool.logsInputOutputHashes !== metadata.logsInputOutputHashes
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Descriptor MCP inconsistente com o registry operacional.",
      });
    }
    if (tool.tenantScoped !== metadata.tenantScoped) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Descriptor MCP incompatível com o isolamento tenant-scoped.",
      });
    }
  });
export type McpTool = z.infer<typeof McpToolSchema>;

/* ------------------------------------------------------------------ */
/* Jobs: ID, estados, lease, retry limitado, cancelamento, reconciliação */
/* ------------------------------------------------------------------ */

export const JOB_STATES = [
  "PENDENTE",
  "EXECUTANDO",
  "PAUSADO",
  "CONCLUIDO",
  "FALHOU",
  "CANCELADO",
] as const;

export const JobSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  tenantId: z.string().min(1),
  state: z.enum(JOB_STATES),
  attempt: z.number().int().nonnegative(),
  maxAttempts: z.number().int().positive(),
  leaseOwner: z.string().min(1).nullable(),
  leaseExpiresAt: z.string().nullable(),
  cancelRequested: z.boolean(),
  idempotencyKey: z.string().min(1),
  billedCalls: z.array(
    z.object({
      callId: z.string().min(1),
      provider: z.string().min(1),
      reconciled: z.boolean(),
      costBrl: z.number().nonnegative().nullable(),
    }),
  ),
  serverContextHash: z.string().min(1).nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Job = z.infer<typeof JobSchema>;

/* ------------------------------------------------------------------ */
/* Indisponibilidade honesta                                          */
/* ------------------------------------------------------------------ */

export type Unavailable = {
  status: "INDISPONIVEL";
  operationId: string;
  reason: string;
  contractVersion: string;
};

export function unavailable(operationId: string, reason: string): Unavailable {
  return { status: "INDISPONIVEL", operationId, reason, contractVersion: CONTRACT_VERSION };
}

export function isUnavailable(value: unknown): value is Unavailable {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { status?: unknown }).status === "INDISPONIVEL"
  );
}

/* ------------------------------------------------------------------ */
/* Política de exportação — CONSULTIVA. Quem decide é o servidor.       */
/* ------------------------------------------------------------------ */

export type ExportAdvice = {
  advisory: true;
  verdict: "PERMITE" | "ALERTA" | "BLOQUEIA" | "EXIGE_LIBERACAO_HUMANA";
  explanation: string;
};

/**
 * Regra de exibição. Não concede nada: aprovação, liberação, MFA, alçada e hash
 * são validados pelo servidor. Serve para a interface não prometer o que o
 * servidor pode recusar.
 */
export function adviseExport(state: ValidatorState): ExportAdvice {
  switch (state) {
    case "CONFIRMADA":
      return {
        advisory: true,
        verdict: "PERMITE",
        explanation: "Citação confirmada pelo validador.",
      };
    case "SUBSTITUÍVEL":
      return {
        advisory: true,
        verdict: "ALERTA",
        explanation: "Citação substituível: o servidor deve alertar e sugerir substituição.",
      };
    case "INEXISTENTE":
    case "REVOGADA":
    case "FORÇADA":
    case "CONTRADITÓRIA":
      return {
        advisory: true,
        verdict: "BLOQUEIA",
        explanation: "Bloqueada até remoção ou substituição da citação.",
      };
    case "NÃO CONFIRMADA":
    case "INDISPONÍVEL":
      return {
        advisory: true,
        verdict: "EXIGE_LIBERACAO_HUMANA",
        explanation:
          "Bloqueada por padrão. Exige liberação humana com justificativa, MFA novo e manifesto, validada pelo servidor.",
      };
  }
}

/* ------------------------------------------------------------------ */
/* Política de ambiente                                                */
/* ------------------------------------------------------------------ */

export const ENVIRONMENT_POLICY = {
  E6_A: {
    allows: ["TRABALHO_LOCAL", "LEITURA_PUBLICA"],
    forbids: ["DADOS_REAIS", "ENVIO_EXTERNO", "CONTRATACAO", "COTACAO"],
  },
  E6_B: {
    allows: ["TRABALHO_LOCAL", "LEITURA_PUBLICA", "ENVIO_EXTERNO_COM_CONFIRMACAO_PONTUAL"],
    requiresPointConfirmationFor: ["ENVIO", "CONTRATACAO", "COTACAO"],
    autonomousExternalContact: false,
  },
} as const;

export type EnvironmentId = keyof typeof ENVIRONMENT_POLICY;

/* ------------------------------------------------------------------ */
/* Registro de operações sem backend                                   */
/* ------------------------------------------------------------------ */

export type BackendOperation = {
  id: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  sensitive: boolean;
  /** false = ainda não confrontado com a API FastAPI real. Nada aqui é assumido como existente. */
  verifiedAgainstApi: boolean;
  expectedContract: string;
  policy: string;
  expectedError: string;
  dependency: string;
  test: string;
};

export const BACKEND_OPERATIONS: BackendOperation[] = [
  {
    id: "notificacoes.push.estado",
    method: "POST",
    path: "/api/v1/notificacoes/push/estado",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "PushStatusRequestSchema / PushStatusSchema",
    policy: "Servidor valida titularidade e empresa da inscrição antes de responder.",
    expectedError: "401 sessão inválida, 403 sem acesso e 422 inscrição inválida.",
    dependency: "W-2 deve homologar o escopo e a configuração VAPID.",
    test: "w1-push-service cobre o bloqueio e o contrato proposto.",
  },
  {
    id: "notificacoes.push.salvar",
    method: "PUT",
    path: "/api/v1/notificacoes/push/inscricoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "PushSaveSchema / PushMutationResultSchema",
    policy: "Servidor valida titularidade, escopo e destino antes de gravar.",
    expectedError:
      "401 sessão inválida, 403 sem acesso, 409 titularidade conflitante e 422 entrada inválida.",
    dependency: "W-2 deve homologar autorização e idempotência.",
    test: "w1-push-service cobre o bloqueio e o contrato proposto.",
  },
  {
    id: "notificacoes.push.remover",
    method: "DELETE",
    path: "/api/v1/notificacoes/push/inscricoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "PushRemoveSchema / PushMutationResultSchema",
    policy: "Servidor remove somente inscrição autorizada da empresa e usuário ativos.",
    expectedError: "401 sessão inválida, 403 sem acesso e 422 entrada inválida.",
    dependency: "W-2 deve homologar autorização e idempotência.",
    test: "w1-push-service cobre o bloqueio e o contrato proposto.",
  },
  {
    id: "perfil.editar-proprio",
    method: "PATCH",
    path: "/api/v1/usuarios/me",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "ProfileEditInputSchema / ProfileEditResponseSchema",
    policy: "Servidor deriva identidade e empresa da sessão e aceita somente full_name.",
    expectedError: "401 sessão inválida, 403 sem acesso, 422 nome inválido.",
    dependency: "W-2 deve confirmar autorização, isolamento e persistência do perfil.",
    test: "profile-edit-service e profile-edit-editor cobrem validação e falhas.",
  },
  {
    id: "notificacoes.listar",
    method: "GET",
    path: "/api/v1/notificacoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "NotificationPageSchema",
    policy: "Usuário e empresa são derivados da sessão autorizada pelo servidor. Cursor opaco.",
    expectedError: "401 sessão inválida, 403 sem acesso, 422 cursor inválido e 503 indisponível.",
    dependency: "W-2 deve homologar o contrato de avisos e isolamento entre empresas.",
    test: "w1-notification-inbox e inbox-service cobrem retentativa e bloqueio local.",
  },
  {
    id: "notificacoes.marcar-lido",
    method: "PATCH",
    path: "/api/v1/notificacoes/{id}/lido",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "NotificationReadSchema",
    policy: "O servidor autoriza o aviso para o usuário e empresa ativos. Marcação idempotente.",
    expectedError: "401 sessão inválida, 403 sem acesso e 404 aviso indisponível.",
    dependency: "W-2 deve homologar a marcação e a resposta confirmada.",
    test: "w1-notification-inbox cobre confirmação e inbox-service cobre bloqueio.",
  },
  {
    id: "upload.sessao",
    method: "POST",
    path: "/api/v1/casos/{casoId}/uploads",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "UploadSessionResponse",
    policy:
      "O tenant e a chave de storage são derivados no servidor; o navegador nunca escolhe bucket ou tenant.",
    expectedError:
      "409 para idempotência conflitante; 413 para limite; 422 para nome ou partes inválidas.",
    dependency: "FastAPI F2-02/F2-03; storage local ou S3/MinIO presigned configurado.",
    test: "Integração PostgreSQL com idempotência, tamanho e nome seguro; E2E presigned ainda pendente.",
  },
  {
    id: "upload.presign-part",
    method: "POST",
    path: "/api/v1/uploads/{uploadId}/parts/{partNumber}/presign",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "UploadPresignResponse",
    policy:
      "URL curta e emitida somente para sessão do tenant autenticado; nunca persistir URL ou credencial no frontend.",
    expectedError:
      "404 sessão inexistente; 409 backend não-S3 ou sessão concluída; 410 sessão expirada.",
    dependency: "F2-03 ObjectStorage S3/MinIO com credenciais de runtime.",
    test: "Fake S3 valida operação upload_part e ETag; teste contra storage real ainda pendente.",
  },
  {
    id: "upload.register-part",
    method: "POST",
    path: "/api/v1/uploads/{uploadId}/parts/{partNumber}/register",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "UploadPartResponse",
    policy:
      "ETag, tamanho e hash são metadados registrados para a sessão autenticada; retry divergente falha fechado.",
    expectedError:
      "409 metadados divergentes; 413 parte acima do limite; 422 parte fora da sessão.",
    dependency: "F2-03 migration 008 e callback explícito após PUT presigned.",
    test: "Integração registra uma parte uma única vez; E2E presigned ainda pendente.",
  },
  {
    id: "upload.reconcile-expired",
    method: "POST",
    path: "/api/v1/uploads/reconcile-expired",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "UploadReconcileResponse",
    policy:
      "Somente admin_empresa do tenant ativo pode disparar reconciliação; quota e cleanup são server-side.",
    expectedError:
      "403 sem portal:manage; 503 quando o storage externo não consegue abortar multipart.",
    dependency:
      "F2-04 quota transacional e outbox de cleanup; scheduler de produção ainda pendente.",
    test: "Integração expira sessão, libera reserva e conclui cleanup local; scheduler automático ainda pendente.",
  },
  {
    id: "caso.ler",
    method: "GET",
    path: "/api/v1/casos/{casoId}",
    sensitive: false,
    verifiedAgainstApi: false,
    expectedContract: "CaseSchema",
    policy: "Tenant derivado da identidade autenticada; empresa vinda do payload é rejeitada.",
    expectedError: "404 caso inexistente na empresa autenticada; 403 sem permissão.",
    dependency: "API FastAPI + RLS Supabase compatível com E1.",
    test: "Fixture sintética: dois tenants, um caso por tenant; leitura cruzada deve falhar.",
  },
  {
    id: "inventario.listar",
    method: "GET",
    path: "/api/v1/casos/{casoId}/inventario",
    sensitive: false,
    verifiedAgainstApi: true,
    expectedContract: "InventoryResponse",
    policy: "Somente leitura; itens incompletos marcados como INCOMPLETO, nunca como COMPLETO.",
    expectedError: "404 quando o caso não pertence à empresa autenticada; 403 sem permissão.",
    dependency: "FastAPI F2-01; upload e OCR ainda são dependências posteriores.",
    test: "Fixture PostgreSQL sintética: documento com página pendente; completude separa arquivos e páginas.",
  },
  {
    id: "provas.matriz",
    method: "GET",
    path: "/api/v1/casos/{casoId}/matriz-provas",
    sensitive: false,
    verifiedAgainstApi: false,
    expectedContract: "EvidenceSchema[]",
    policy: "Estado do validador é escrito pelo validador; a interface não escreve estado.",
    expectedError: "503 quando o validador está indisponível; estado INDISPONÍVEL com motivo.",
    dependency: "Validador determinístico (RQ-05) e revisão humana de pertinência (RQ-05b).",
    test: "Fixture sintética com citação de página errada: estado bloqueante e justificativa presente.",
  },
  {
    id: "citacao.validar",
    method: "POST",
    path: "/api/v1/citacoes/{citacaoId}/validar",
    sensitive: false,
    verifiedAgainstApi: false,
    expectedContract: "ValidatorResultSchema",
    policy:
      "Em dúvida, NÃO CONFIRMADA com motivo. Direito material na data dos fatos; processual na data do ato.",
    expectedError: "503 validador indisponível; 422 quando falta página ou trecho.",
    dependency: "Validador determinístico + sign-off jurídico G8 para vigência.",
    test: "Fixture sintética com norma revogada: estado REVOGADA e motivo preenchido.",
  },
  {
    id: "debate.iniciar",
    method: "POST",
    path: "/api/v1/casos/{casoId}/debates",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "DebateSchema",
    policy:
      "Defesa e Crítico em provedores distintos; Avaliador em terceiro provedor; Auditor com revisão de provedor diferente do autor. Sem papel Juiz. Teto de rodadas, tokens e R$.",
    expectedError: "409 provedores insuficientes; 422 teto inválido; 503 motor indisponível.",
    dependency: "Gateway de provedores oficiais e controle de custo no servidor.",
    test: "Fixture sintética com dois provedores iguais: deve recusar antes de qualquer chamada cobrada.",
  },
  {
    id: "debate.intervir",
    method: "POST",
    path: "/api/v1/debates/{debateId}/intervencoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "DebateSchema.humanInterventions",
    policy: "Instrução registrada com identidade e versão; versão da instrução é imutável.",
    expectedError: "409 debate encerrado; 403 sem permissão de escrita.",
    dependency: "Serviço de debate com estado persistente e idempotência.",
    test: "Fixture sintética: duas instruções iguais com a mesma chave de idempotência geram um único registro.",
  },
  {
    id: "aprovacao.fila",
    method: "GET",
    path: "/api/v1/aprovacoes/fila",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "ApprovalQueueSchema",
    policy:
      "Proposta de leitura com permissão draft.view. O servidor deriva a empresa da sessão e retorna apenas itens autorizados. Leitura sem efeito e sem chave de idempotência.",
    expectedError:
      "401 sessão expirada; 403 sem permissão; 503 indisponibilidade. Resposta inválida é recusada pelo cliente.",
    dependency: "Rota autorizada de fila no serviço de minutas e aprovação.",
    test: "Transporte de teste cobre fila vazia, identidade alterada e falhas; validar contrato e isolamento contra FastAPI em W-2.",
  },
  {
    id: "minuta.aprovar",
    method: "POST",
    path: "/api/v1/minutas/{minutaId}/aprovacoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "HumanDecisionSchema",
    policy:
      "Servidor valida evento MFA, sessão, alçada e hash. A interface nunca concede aprovação sozinha. Edição invalida aprovação anterior.",
    expectedError:
      "401 MFA ausente ou expirado; 409 hash divergente da versão atual; 403 alçada insuficiente.",
    dependency: "Serviço de minuta, cofre de MFA e trilha de auditoria.",
    test: "Fixture sintética: minuta alterada após aprovação; nova aprovação deve falhar por hash divergente.",
  },
  {
    id: "minuta.exportar",
    method: "POST",
    path: "/api/v1/minutas/{minutaId}/exportacoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "ManifestSchema",
    policy:
      "DOCX aprovado somente pelo serviço autorizado; rascunho identificado. Sem assinatura ou protocolo automático. Exportação com qualquer liberação exige MFA novo.",
    expectedError: "409 citação bloqueante; 401 MFA novo ausente; 403 serviço não autorizado.",
    dependency: "Serviço de minuta e serviço de exportação autorizado.",
    test: "Fixture sintética com citação FORÇADA: exportação recusada sem produzir arquivo.",
  },
  {
    id: "custos.relatorio",
    method: "GET",
    path: "/api/v1/custos",
    sensitive: false,
    verifiedAgainstApi: false,
    expectedContract: "CostEntrySchema[] + MonthlyReconciliationSchema",
    policy: "Custo medido separado do estimado. Nenhum valor gerado por modelo de linguagem.",
    expectedError: "503 sem medição no período; conciliação devolvida como não conciliada.",
    dependency: "Medição do gateway e fatura mensal (RQ-12).",
    test: "Fixture sintética com diferença de 11%: withinTolerance deve ser false.",
  },
  {
    id: "mcp.conexoes",
    method: "GET",
    path: "/api/v1/mcp/conexoes",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "McpOverviewSchema.connections",
    policy:
      "URL e status conectado só quando configurados e testados. A interface não armazena tokens em texto aberto. Nunca aprovar em nome de humano.",
    expectedError: "503 servidor MCP não configurado; 403 escopo insuficiente.",
    dependency: "Servidor MCP (Python ou adaptador FastAPI) com OAuth validado.",
    test: "Fixture sintética: tentativa de selecionar tenant por payload deve ser rejeitada.",
  },
  {
    id: "auditoria.trilha",
    method: "GET",
    path: "/api/v1/auditoria/trilha",
    sensitive: true,
    verifiedAgainstApi: false,
    expectedContract: "ManifestSchema.trail",
    policy:
      "Append-only assinado; administrador não reescreve eventos. Exportação exige autorização.",
    expectedError: "403 sem autorização de exportação; 503 sem evidência de integridade.",
    dependency: "Trilha append-only com KMS, cópia WORM e âncora externa.",
    test: "Fixture sintética: tentativa de alteração de evento deve falhar na verificação de integridade.",
  },
];

/**
 * Operações sensíveis que a interface deve manter bloqueadas enquanto o backend
 * não responder de verdade. Nenhuma delas pode ser concluída por lógica de tela.
 */
export function sensitiveOperationsWithoutBackend(): BackendOperation[] {
  return BACKEND_OPERATIONS.filter((op) => op.sensitive);
}
