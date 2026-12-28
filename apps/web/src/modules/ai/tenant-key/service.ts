import type { z } from "zod";
import { apiRequest, ApiClientError, SENSITIVE_REQUESTS_SUPPORTED } from "@/services/api-client";
import { tenantPrecondition } from "@/services/tenant-precondition";
import {
  KeyScopedOverviewSchema,
  KeyOperationIdSchema,
  KeyOperationReserveSchema,
  KeyOperationResultSchema,
  KeyOperationCurrentSchema,
  KeyOperationSubmitSchema,
  KeyChallengeRequestSchema,
  KeyChallengeSchema,
  type KeyAction,
  type KeyMutation,
} from "@dz23/contracts";

import { KEY_BACKEND_HOMOLOGADO } from "./config";
export { KEY_BACKEND_HOMOLOGADO } from "./config";

const basePath = "/api/v1/configuracoes/ia/chaves";
export class KeyServiceError extends Error {
  constructor(readonly kind: "bloqueado" | "sessao" | "proibido" | "falha") {
    super("Não foi possível concluir a operação de chave.");
  }
}

async function request<T>(
  userId: string,
  path: string,
  schema: z.ZodType<T>,
  body?: unknown,
  signal?: AbortSignal,
  companyId?: string,
): Promise<T> {
  // O suporte precisa estar integrado no cliente único antes de qualquer envio de segredo.
  if (!KEY_BACKEND_HOMOLOGADO || !userId || !companyId || !SENSITIVE_REQUESTS_SUPPORTED)
    throw new KeyServiceError("bloqueado");
  if (signal?.aborted) throw new KeyServiceError("falha");
  // O prazo cobre também a leitura da sessão, que pode não responder ao abort.
  const controller = new AbortController();
  let rejectDeadline: (reason: Error) => void = () => {};
  const deadline = new Promise<never>((_, reject) => {
    rejectDeadline = reject;
  });
  const cancel = () => {
    controller.abort();
    rejectDeadline(new KeyServiceError("falha"));
  };
  const timer = setTimeout(cancel, 15_000);
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    const options = {
      schema,
      method: body === undefined ? "GET" : "POST",
      body,
      sensitive: true as const,
      expectedUserId: userId,
      headers: tenantPrecondition(companyId),
      signal: controller.signal,
    };
    return await Promise.race([apiRequest(basePath + path, options), deadline]);
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 401 || error.kind === "unauthorized")
        throw new KeyServiceError("sessao");
      if (error.status === 403 || error.kind === "forbidden") throw new KeyServiceError("proibido");
      // O transporte não fornece códigos de negócio autenticados para estes status.
      // Um conflito ou erro de validação genérico não comprova que a mutação foi rejeitada.
      if (error.status === 409 || error.status === 410 || error.status === 422)
        throw new KeyServiceError("falha");
      if (
        error.status === 404 ||
        error.status === 405 ||
        error.status === 501 ||
        error.kind === "invalid_response" ||
        error.kind === "offline"
      )
        throw new KeyServiceError("bloqueado");
    }
    throw new KeyServiceError("falha");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

function createTenantKeyService() {
  return {
    overview: async (userId: string, signal?: AbortSignal, companyId?: string) => {
      if (!companyId?.trim()) throw new KeyServiceError("bloqueado");
      const result = await request(
        userId,
        "",
        KeyScopedOverviewSchema,
        undefined,
        signal,
        companyId,
      );
      if (result.usuario_id !== userId || result.empresa_id !== companyId)
        throw new KeyServiceError("sessao");
      return result.resumo;
    },
    challenge: async (
      userId: string,
      acao: KeyAction,
      provedor: string,
      signal?: AbortSignal,
      companyId?: string,
    ) => {
      if (!companyId?.trim()) throw new KeyServiceError("bloqueado");
      const input = KeyChallengeRequestSchema.safeParse({ acao, provedor });
      if (!input.success) throw new KeyServiceError("falha");
      const result = await request(
        userId,
        "/desafio-mfa",
        KeyChallengeSchema,
        input.data,
        signal,
        companyId,
      );
      if (
        result.usuario_id !== userId ||
        result.empresa_id !== companyId ||
        result.acao !== acao ||
        result.provedor !== provedor
      )
        throw new KeyServiceError("sessao");
      return result;
    },
    current: async (userId: string, companyId: string, signal?: AbortSignal) => {
      if (!companyId.trim()) throw new KeyServiceError("bloqueado");
      const result = await request(
        userId,
        "/operacoes/atual",
        KeyOperationCurrentSchema,
        undefined,
        signal,
        companyId,
      );
      if (
        result.usuario_id !== userId ||
        result.empresa_id !== companyId ||
        (result.operacao &&
          (result.operacao.usuario_id !== userId || result.operacao.empresa_id !== companyId))
      )
        throw new KeyServiceError("sessao");
      return result;
    },
    reserve: async (
      userId: string,
      companyId: string,
      operationId: string,
      binding: Pick<KeyMutation, "acao" | "provedor" | "desafio_id">,
      signal?: AbortSignal,
    ) => {
      const reservation = KeyOperationReserveSchema.safeParse({
        operacao_id: operationId,
        ...binding,
      });
      if (!companyId.trim() || !reservation.success) throw new KeyServiceError("falha");
      const result = await request(
        userId,
        "/operacoes/reservar",
        KeyOperationResultSchema,
        reservation.data,
        signal,
        companyId,
      );
      if (
        result.usuario_id !== userId ||
        result.empresa_id !== companyId ||
        result.operacao_id !== operationId
      )
        throw new KeyServiceError("sessao");
      return result;
    },
    result: async (
      userId: string,
      companyId: string,
      operationId: string,
      signal?: AbortSignal,
    ) => {
      if (!companyId.trim() || !KeyOperationIdSchema.safeParse(operationId).success)
        throw new KeyServiceError("falha");
      const result = await request(
        userId,
        "/operacoes/resultado",
        KeyOperationResultSchema,
        { operacao_id: operationId },
        signal,
        companyId,
      );
      if (
        result.usuario_id !== userId ||
        result.empresa_id !== companyId ||
        result.operacao_id !== operationId
      )
        throw new KeyServiceError("sessao");
      return result;
    },
    mutate: async (
      userId: string,
      companyId: string,
      operationId: string,
      input: KeyMutation,
      signal?: AbortSignal,
    ) => {
      const parsed = KeyOperationSubmitSchema.safeParse({
        operacao_id: operationId,
        operacao: input,
      });
      if (!companyId.trim() || !parsed.success) throw new KeyServiceError("falha");
      const result = await request(
        userId,
        "/operacoes",
        KeyOperationResultSchema,
        parsed.data,
        signal,
        companyId,
      );
      if (
        result.usuario_id !== userId ||
        result.empresa_id !== companyId ||
        result.operacao_id !== operationId
      )
        throw new KeyServiceError("sessao");
      return result;
    },
  };
}

export const tenantKeyService = createTenantKeyService();
