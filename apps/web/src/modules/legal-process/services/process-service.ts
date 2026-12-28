import {
  ConfirmedDeadlineCreateSchema,
  ConfirmedDeadlinePageSchema,
  ConfirmedDeadlineSchema,
  PROCESS_SEARCH_CONTRACT,
  ProcessSearchRequestSchema,
  ProcessSearchResponseSchema,
  ProcessConfirmedDeadlineFilterSchema,
  serializeProcessConfirmedDeadlineFilter,
} from "@dz23/contracts";
import { PROCESS_DEADLINE_CONTRACT_ENABLED } from "../types/deadline-filter";
import { z } from "zod";
import {
  Process,
  ProcessParty,
  ProcessEvent,
  ProcessReminder,
  ProcessFilters,
  ProcessFormData,
  ProcessFee,
  ProcessListResponseSchema,
  ProcessDetailSchema,
  ProcessResponsibleSchema,
  ProcessLookupResponseSchema,
  type ProcessLookupOption,
} from "../types";
import { apiRequest } from "@/services/api-client";
import { ApiClientError } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import { legacySessionSignal } from "@/integrations/supabase/client";
import { isLocalAuthenticatedE2E } from "@/lib/e2e-environment";

export type ProcessRequestScope = {
  userId: string;
  companyId: string;
  signal?: AbortSignal;
};

// W-1 permanece fechado em produção. O E2E usa exclusivamente o FastAPI local
// com dados sintéticos e exercita o mesmo contrato, incluindo autorização.
export const PROCESS_CONTRACT_HOMOLOGADO = isLocalAuthenticatedE2E(import.meta.env);
export const PROCESS_LOOKUP_CONTRACT_HOMOLOGADO = false;

export class ProcessMutationUncertainError extends Error {
  constructor(
    message = "Resultado da alteração incerto. Reconciliação no servidor pendente antes de repetir.",
  ) {
    super(message);
  }
}

const EmptyResponseSchema = z.undefined();
const ClientProcessSearchResponseSchema = ProcessSearchResponseSchema.refine(
  (value) => value.items.length <= PROCESS_SEARCH_CONTRACT.clientLimit,
  "Quantidade de resultados incompatível com o limite solicitado.",
);

function unavailableRelatedData(resource: string): never {
  throw new ApiClientError(
    "unavailable",
    `Dados de ${resource} aguardam contrato FastAPI tenant-scoped verificado. Nenhuma consulta legada foi executada.`,
  );
}

function nullableText(value: string | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  return value.trim() === "" ? null : value;
}

function apiValue(value: number | null | undefined): number | null | undefined {
  return value === undefined || value === null ? value : Math.round(value * 100);
}

function frontendProcess<T extends { value?: number | null }>(process: T): T {
  return {
    ...process,
    value:
      process.value === null || process.value === undefined ? process.value : process.value / 100,
  };
}

function casePayload(formData: ProcessFormData): Record<string, unknown> {
  return {
    title: formData.title,
    process_number: nullableText(formData.process_number),
    client_id: nullableText(formData.client_id),
    court: nullableText(formData.court),
    court_branch: nullableText(formData.court_branch),
    status: formData.status,
    priority: nullableText(formData.priority),
    responsible_user_id: nullableText(formData.responsible_user_id),
    class_id: nullableText(formData.class_id),
    subject_id: nullableText(formData.subject_id),
    area: nullableText(formData.area),
    value: apiValue(formData.value),
    description: nullableText(formData.description),
  };
}

function partialCasePayload(formData: Partial<ProcessFormData>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const fields = [
    "title",
    "process_number",
    "client_id",
    "court",
    "court_branch",
    "status",
    "priority",
    "responsible_user_id",
    "class_id",
    "subject_id",
    "area",
    "value",
    "description",
  ] as const;
  for (const field of fields) {
    if (formData[field] !== undefined) {
      payload[field] =
        field === "value"
          ? apiValue(formData.value)
          : typeof formData[field] === "string"
            ? nullableText(formData[field] as string)
            : formData[field];
    }
  }
  return payload;
}

// A opção permite exercitar o protocolo com transporte sintético nos testes.
export function createProcessService({
  contractApproved = false,
  lookupApproved = false,
  request = apiRequest,
}: {
  contractApproved?: boolean;
  lookupApproved?: boolean;
  request?: typeof apiRequest;
} = {}) {
  // Contrato proposto, pendente de homologação no servidor.
  const resultSchema = z.object({
    operacao_id: z.string().uuid(),
    usuario_id: z.string(),
    empresa_id: z.string(),
    estado: z.enum(["PENDENTE", "CONCLUIDO", "REJEITADO"]),
  });
  const discoverySchema = z.object({
    usuario_id: z.string(),
    empresa_id: z.string(),
    verificacao_completa: z.literal(true),
    operacoes: z.array(resultSchema),
  });
  const legacySchema = z.object({
    usuario_id: z.string(),
    empresa_id: z.string(),
    estado: z.enum(["PENDENTE", "CONCLUIDO", "REJEITADO"]),
    verificacao_completa: z.literal(true),
  });
  type Result = { operacao_id: string; estado: "PENDENTE" | "CONCLUIDO" | "REJEITADO" };
  const idsSchema = z.array(z.string().uuid());
  const oldStorageKey = "dz23-process-pending-v2";
  const busy = new Set<string>();

  function readIds(key: string): string[] {
    try {
      const raw = sessionStorage.getItem(key);
      return raw === null ? [] : idsSchema.parse(JSON.parse(raw));
    } catch {
      throw new ApiClientError(
        "unavailable",
        "Recuperação local indisponível. Alterações bloqueadas.",
      );
    }
  }
  function writeIds(key: string, ids: string[]) {
    try {
      sessionStorage.setItem(key, JSON.stringify([...new Set(ids)]));
    } catch {
      throw new ApiClientError(
        "unavailable",
        "Não foi possível registrar a operação para recuperação.",
      );
    }
  }
  const receiptsSchema = z.array(
    z.object({
      operacao_id: z.union([z.string().uuid(), z.literal("legado")]),
      estado: z.enum(["CONCLUIDO", "REJEITADO"]),
    }),
  );
  function readReceipts(storage: string): z.infer<typeof receiptsSchema> {
    try {
      const raw = sessionStorage.getItem(storage + ":receipts");
      return raw === null ? [] : receiptsSchema.parse(JSON.parse(raw));
    } catch {
      throw new ApiClientError("unavailable", "Recuperação local indisponível.");
    }
  }
  function saveReceipt(storage: string, result: Result) {
    if (result.estado === "PENDENTE") return;
    try {
      const previous = readReceipts(storage).filter(
        (item) => item.operacao_id !== result.operacao_id,
      );
      sessionStorage.setItem(storage + ":receipts", JSON.stringify([...previous, result]));
    } catch {
      throw new ApiClientError(
        "unavailable",
        "Não foi possível preservar o resultado da operação.",
      );
    }
  }
  function validate(scope: ProcessRequestScope) {
    if (!scope?.userId?.trim() || !scope.companyId?.trim())
      throw new ApiClientError("unauthorized", "Identidade do processo indisponível.", 401);
    if (scope.signal?.aborted) throw new ApiClientError("aborted", "Solicitação cancelada.");
    if (!contractApproved)
      throw new ApiClientError("unavailable", "Contrato de processos ainda não homologado.");
    return tenantPrecondition(scope.companyId);
  }
  function scopeKey(scope: ProcessRequestScope) {
    return JSON.stringify([scope.userId, scope.companyId]);
  }
  async function storageFor(scope: ProcessRequestScope): Promise<string> {
    // Um segredo aleatório por aba evita gravar identificadores de identidade nas chaves.
    try {
      const secretKey = "dz23-process-tab-secret-v3";
      let secret = sessionStorage.getItem(secretKey);
      if (!secret) {
        secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join("");
        sessionStorage.setItem(secretKey, secret);
      }
      if (!/^[0-9a-f]{64}$/.test(secret)) throw new Error();
      const bytes = Uint8Array.from(secret.match(/../g)!, (v) => parseInt(v, 16));
      const key = await crypto.subtle.importKey(
        "raw",
        bytes,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const signature = await crypto.subtle.sign(
        "HMAC",
        key,
        new TextEncoder().encode(scopeKey(scope)),
      );
      return (
        "dz23-process-scope-v3:" +
        Array.from(new Uint8Array(signature), (v) => v.toString(16).padStart(2, "0")).join("")
      );
    } catch {
      throw new ApiClientError(
        "unavailable",
        "Recuperação local indisponível. Alterações bloqueadas.",
      );
    }
  }
  function assertOwner(
    scope: ProcessRequestScope,
    result: { usuario_id: string; empresa_id: string },
  ) {
    if (scope.signal?.aborted) throw new ApiClientError("aborted", "Solicitação cancelada.");
    if (result.usuario_id !== scope.userId || result.empresa_id !== scope.companyId)
      throw new ApiClientError("invalid_response", "Resposta de reconciliação inválida.");
  }
  async function recover(scope: ProcessRequestScope, storage: string): Promise<Result[]> {
    const headers = validate(scope);
    const auth = {
      sensitive: true as const,
      expectedUserId: scope.userId,
      headers,
      signal: scope.signal,
    };
    const results: Result[] = [];
    // A descoberta autenticada deve cercar requisições anteriores deste contexto
    // e retornar somente operações deste contexto, com cobertura completa.
    // Nenhum ID local é enviado durante a descoberta.
    const unscoped = readIds(oldStorageKey);
    if (unscoped.length) {
      const response = discoverySchema.parse(
        await request("/api/v1/casos/operacoes/recuperar", {
          ...auth,
          method: "GET",
          schema: discoverySchema,
        }),
      );
      assertOwner(scope, response);
      for (const operation of response.operacoes) {
        assertOwner(scope, operation);
      }
      // Preservar IDs não atribuídos para recuperação pelo contexto original.
      const owned = response.operacoes
        .map((operation) => operation.operacao_id)
        .filter((id) => unscoped.includes(id));
      writeIds(storage, [...readIds(storage), ...owned]);
      writeIds(
        oldStorageKey,
        readIds(oldStorageKey).filter((id) => !owned.includes(id)),
      );
    }
    // O marcador antigo não tinha ID de operação. Só o servidor pode provar
    // que todas as operações legadas deste contexto terminaram e foram cercadas.
    const legacyKey = "dz23-process-mutation:" + scopeKey(scope);
    let legacy: string | null;
    try {
      legacy = sessionStorage.getItem(legacyKey);
    } catch {
      throw new ApiClientError("unavailable", "Recuperação local indisponível.");
    }
    if (legacy) {
      const response = legacySchema.parse(
        await request("/api/v1/casos/operacoes/legado", {
          ...auth,
          method: "GET",
          schema: legacySchema,
        }),
      );
      assertOwner(scope, response);
      results.push({ operacao_id: "legado", estado: response.estado });
      if (response.estado !== "PENDENTE") {
        saveReceipt(storage, { operacao_id: "legado", estado: response.estado });
        try {
          sessionStorage.removeItem(legacyKey);
        } catch {
          throw new ApiClientError(
            "unavailable",
            "Não foi possível atualizar a recuperação local.",
          );
        }
      }
    }
    for (const id of readIds(storage)) {
      const result = resultSchema.parse(
        await request("/api/v1/casos/operacoes/" + encodeURIComponent(id), {
          ...auth,
          method: "GET",
          schema: resultSchema,
        }),
      );
      assertOwner(scope, result);
      if (result.operacao_id !== id)
        throw new ApiClientError("invalid_response", "Resposta de reconciliação inválida.");
      results.push({ operacao_id: id, estado: result.estado });
      if (result.estado !== "PENDENTE") {
        saveReceipt(storage, { operacao_id: id, estado: result.estado });
        writeIds(
          storage,
          readIds(storage).filter((item) => item !== id),
        );
      }
    }
    return results;
  }
  async function withSession<T>(
    scope: ProcessRequestScope,
    operation: (scope: ProcessRequestScope) => Promise<T>,
  ): Promise<T> {
    // A intenção pertence à sessão existente antes de qualquer espera assíncrona.
    const session = legacySessionSignal();
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (session.aborted || scope.signal?.aborted) abort();
    session.addEventListener("abort", abort, { once: true });
    scope.signal?.addEventListener("abort", abort, { once: true });
    try {
      const result = await operation({ ...scope, signal: controller.signal });
      if (controller.signal.aborted) throw new ApiClientError("aborted", "Solicitação cancelada.");
      return result;
    } finally {
      session.removeEventListener("abort", abort);
      scope.signal?.removeEventListener("abort", abort);
    }
  }

  async function scopedRequest<T>(
    path: string,
    scope: ProcessRequestScope,
    options: { method: string; schema: z.ZodType<T>; body?: unknown; readOnly?: boolean },
  ): Promise<T> {
    return withSession(scope, (bound) => executeScopedRequest(path, bound, options));
  }

  async function deadlineRequest<T>(
    path: string,
    scope: ProcessRequestScope,
    method: "GET" | "POST" | "DELETE",
    schema: z.ZodType<T>,
    body?: unknown,
  ): Promise<T> {
    return withSession(scope, async (bound) => {
      const headers = validate(bound);
      return request(path, {
        method,
        schema,
        body,
        headers,
        sensitive: true,
        expectedUserId: bound.userId,
        signal: bound.signal,
      });
    });
  }

  async function executeScopedRequest<T>(
    path: string,
    scope: ProcessRequestScope,
    options: { method: string; schema: z.ZodType<T>; body?: unknown; readOnly?: boolean },
  ): Promise<T> {
    const headers = validate(scope);
    if (options.method === "GET" || options.readOnly) {
      const result = await request(path, {
        ...options,
        sensitive: true,
        expectedUserId: scope.userId,
        headers,
        signal: scope.signal,
      });
      if (scope.signal?.aborted) throw new ApiClientError("aborted", "Solicitação cancelada.");
      return result;
    }
    const key = scopeKey(scope);
    if (busy.has(key)) throw new ProcessMutationUncertainError();
    busy.add(key);
    try {
      const storage = await storageFor(scope);
      const previous = await recover(scope, storage);
      if (previous.some((operation) => operation.estado === "PENDENTE"))
        throw new ProcessMutationUncertainError();
      if (previous.length || readReceipts(storage).length)
        throw new ProcessMutationUncertainError(
          "Reconheça os recibos da operação anterior antes de confirmar uma nova alteração.",
        );
      validate(scope);
      const id = crypto.randomUUID();
      writeIds(storage, [...readIds(storage), id]);
      try {
        const result = await request(path, {
          ...options,
          sensitive: true,
          expectedUserId: scope.userId,
          headers: { ...headers, "Idempotency-Key": id },
          signal: scope.signal,
        });
        if (scope.signal?.aborted) throw new ProcessMutationUncertainError();
        writeIds(
          storage,
          readIds(storage).filter((item) => item !== id),
        );
        return result;
      } catch (error) {
        // O cliente global não informa se fetch começou. Falhas ambíguas mantêm a chave.
        if (
          error instanceof ApiClientError &&
          ["unauthorized", "forbidden", "validation"].includes(error.kind) &&
          [400, 401, 403, 422].includes(error.status ?? 0)
        ) {
          writeIds(
            storage,
            readIds(storage).filter((item) => item !== id),
          );
          throw error;
        }
        throw new ProcessMutationUncertainError();
      }
    } finally {
      busy.delete(key);
    }
  }
  async function getLookup(
    resource: "assuntos" | "classes" | "clientes",
    scope: ProcessRequestScope,
  ): Promise<ProcessLookupOption[]> {
    validate(scope);
    if (!lookupApproved)
      throw new ApiClientError("unavailable", "Catálogo de processos ainda não homologado.");
    const raw = await scopedRequest("/api/v1/casos/catalogos/" + resource, scope, {
      method: "GET",
      schema: ProcessLookupResponseSchema,
    });
    const parsed = ProcessLookupResponseSchema.safeParse(raw);
    if (!parsed.success)
      throw new ApiClientError("invalid_response", "Resposta do catálogo de processos inválida.");
    assertOwner(scope, parsed.data);
    return parsed.data.items;
  }
  async function acknowledge(scope: ProcessRequestScope, operationId: string): Promise<void> {
    validate(scope);
    if (!z.union([z.string().uuid(), z.literal("legado")]).safeParse(operationId).success)
      throw new ApiClientError("validation", "Identificador de recibo inválido.");
    const key = scopeKey(scope);
    if (busy.has(key)) throw new ProcessMutationUncertainError();
    busy.add(key);
    try {
      const storage = await storageFor(scope);
      validate(scope);
      const receipts = readReceipts(storage);
      if (!receipts.some((item) => item.operacao_id === operationId))
        throw new ApiClientError("unavailable", "Recibo indisponível neste contexto.");
      try {
        sessionStorage.setItem(
          storage + ":receipts",
          JSON.stringify(receipts.filter((item) => item.operacao_id !== operationId)),
        );
      } catch {
        throw new ApiClientError("unavailable", "Não foi possível reconhecer o recibo.");
      }
    } finally {
      busy.delete(key);
    }
  }
  async function reconcile(scope: ProcessRequestScope) {
    validate(scope);
    const key = scopeKey(scope);
    if (busy.has(key)) throw new ProcessMutationUncertainError();
    busy.add(key);
    try {
      const storage = await storageFor(scope);
      const current = await recover(scope, storage);
      const merged = new Map<string, Result>();
      for (const result of [...readReceipts(storage), ...current])
        merged.set(result.operacao_id, result);
      return [...merged.values()];
    } finally {
      busy.delete(key);
    }
  }
  return {
    async confirmedDeadlines(caseId: string, offset: number, scope: ProcessRequestScope) {
      if (!Number.isSafeInteger(offset) || offset < 0 || offset > 100000)
        throw new ApiClientError("validation", "Página de prazos inválida.");
      return deadlineRequest(
        `/api/v1/casos/${encodeURIComponent(caseId)}/prazos-confirmados?offset=${offset}`,
        scope,
        "GET",
        ConfirmedDeadlinePageSchema,
      );
    },
    async confirmDeadline(caseId: string, input: unknown, scope: ProcessRequestScope) {
      const parsed = ConfirmedDeadlineCreateSchema.safeParse(input);
      if (!parsed.success) throw new ApiClientError("validation", "Confirmação de prazo inválida.");
      return deadlineRequest(
        `/api/v1/casos/${encodeURIComponent(caseId)}/prazos-confirmados`,
        scope,
        "POST",
        ConfirmedDeadlineSchema,
        parsed.data,
      );
    },
    async revokeDeadline(caseId: string, deadlineId: string, scope: ProcessRequestScope) {
      return deadlineRequest(
        `/api/v1/casos/${encodeURIComponent(caseId)}/prazos-confirmados/${encodeURIComponent(deadlineId)}`,
        scope,
        "DELETE",
        ConfirmedDeadlineSchema,
      );
    },
    async acknowledge(scope: ProcessRequestScope, operationId: string): Promise<void> {
      return withSession(scope, (bound) => acknowledge(bound, operationId));
    },
    async reconcile(scope: ProcessRequestScope) {
      return withSession(scope, reconcile);
    },
    async listProcesses(filters: ProcessFilters, scope: ProcessRequestScope): Promise<Process[]> {
      return (await this.listProcessPage(filters, scope)).items;
    },
    async searchProcesses(term: string, scope: ProcessRequestScope) {
      const parsed = ProcessSearchRequestSchema.safeParse({
        term,
        limit: PROCESS_SEARCH_CONTRACT.clientLimit,
      });
      if (!parsed.success)
        throw new ApiClientError("validation", "A busca deve ter entre 3 e 120 caracteres.");
      return scopedRequest(PROCESS_SEARCH_CONTRACT.path, scope, {
        method: PROCESS_SEARCH_CONTRACT.method,
        body: parsed.data,
        schema: ClientProcessSearchResponseSchema,
        readOnly: PROCESS_SEARCH_CONTRACT.readOnly,
      });
    },

    async listProcessPage(
      filters: ProcessFilters,
      scope: ProcessRequestScope,
    ): Promise<{ items: Process[]; total: number | null }> {
      const params = new URLSearchParams();
      const entries: Array<[string, string | undefined]> = [
        ["q", filters.search],
        ["status", filters.status],
        ["priority", filters.priority],
        ["responsible_id", filters.responsible_id],
        ["court", filters.court],
        ["subject", filters.subject],
      ];
      if (filters.deadline !== undefined) {
        if (!PROCESS_DEADLINE_CONTRACT_ENABLED) {
          throw new ApiClientError(
            "unavailable",
            "O filtro de prazo ainda não foi confirmado pela API.",
          );
        }
        const range = ProcessConfirmedDeadlineFilterSchema.safeParse(filters.deadline);
        if (!range.success) throw new ApiClientError("validation", "Intervalo de prazo inválido.");
        const serialized = serializeProcessConfirmedDeadlineFilter(filters.deadline);
        serialized.forEach((value, key) => params.set(key, value));
      }
      entries.forEach(([key, value]) => {
        if (value?.trim()) params.set(key, value.trim());
      });

      const response = await scopedRequest(
        `/api/v1/casos${params.toString() ? `?${params}` : ""}`,
        scope,
        {
          method: "GET",
          schema: ProcessListResponseSchema,
        },
      );
      const items = Array.isArray(response) ? response : response.items;
      const total = Array.isArray(response) ? null : (response.total ?? null);
      if (total !== null && total < items.length) {
        throw new Error("Total de processos incompatível com a resposta.");
      }
      return { items: items.map((item) => frontendProcess(item)) as unknown as Process[], total };
    },

    async getSubjects(scope: ProcessRequestScope) {
      return getLookup("assuntos", scope);
    },
    async getClasses(scope: ProcessRequestScope) {
      return getLookup("classes", scope);
    },
    async getClients(scope: ProcessRequestScope) {
      return getLookup("clientes", scope);
    },
    async getResponsibles(scope: ProcessRequestScope) {
      return scopedRequest("/api/v1/usuarios/responsaveis", scope, {
        method: "GET",
        schema: ProcessResponsibleSchema.array(),
      });
    },

    async getProcess(id: string, scope: ProcessRequestScope): Promise<Process | null> {
      const data = await scopedRequest(`/api/v1/casos/${encodeURIComponent(id)}`, scope, {
        method: "GET",
        schema: ProcessDetailSchema.nullable(),
      });
      return data ? (frontendProcess(data) as unknown as Process) : null;
    },

    async createProcess(formData: ProcessFormData, scope: ProcessRequestScope): Promise<Process> {
      const data = await scopedRequest("/api/v1/casos", scope, {
        method: "POST",
        body: casePayload(formData),
        schema: ProcessDetailSchema,
      });
      return frontendProcess(data) as unknown as Process;
    },

    async getParties(processId: string, scope: ProcessRequestScope): Promise<ProcessParty[]> {
      void processId;
      void scope;
      return unavailableRelatedData("partes");
    },

    async getEvents(processId: string, scope: ProcessRequestScope): Promise<ProcessEvent[]> {
      void processId;
      void scope;
      return unavailableRelatedData("movimentações");
    },

    async getReminders(processId: string, scope: ProcessRequestScope): Promise<ProcessReminder[]> {
      void processId;
      void scope;
      return unavailableRelatedData("prazos");
    },

    async getFees(processId: string, scope: ProcessRequestScope): Promise<ProcessFee[]> {
      void processId;
      void scope;
      return unavailableRelatedData("honorários");
    },

    async updateProcess(
      id: string,
      formData: Partial<ProcessFormData>,
      scope: ProcessRequestScope,
    ): Promise<Process> {
      const data = await scopedRequest(`/api/v1/casos/${encodeURIComponent(id)}`, scope, {
        method: "PATCH",
        body: partialCasePayload(formData),
        schema: ProcessDetailSchema,
      });
      return frontendProcess(data) as unknown as Process;
    },

    async archiveProcess(id: string, scope: ProcessRequestScope): Promise<void> {
      await scopedRequest(`/api/v1/casos/${encodeURIComponent(id)}/arquivar`, scope, {
        method: "POST",
        schema: EmptyResponseSchema,
      });
    },

    async reactivateProcess(id: string, scope: ProcessRequestScope): Promise<Process> {
      const data = await scopedRequest(`/api/v1/casos/${encodeURIComponent(id)}/reativar`, scope, {
        method: "POST",
        schema: ProcessDetailSchema,
      });
      return frontendProcess(data) as unknown as Process;
    },
  };
}

export const processService = createProcessService({
  contractApproved: PROCESS_CONTRACT_HOMOLOGADO,
  lookupApproved: PROCESS_LOOKUP_CONTRACT_HOMOLOGADO,
});
