import type { z } from "zod";
import { apiRequest, ApiClientError, SENSITIVE_REQUESTS_SUPPORTED } from "@/services/api-client";
import {
  KeyChallengeRequestSchema,
  KeyChallengeSchema,
  KeyMutationResponseSchema,
  KeyMutationSchema,
  KeyOverviewSchema,
  type KeyAction,
  type KeyMutation,
} from "@dz23/contracts";

// S� habilitar ap�s implementa��o e homologa��o das rotas no mount do backend.
export const KEY_BACKEND_HOMOLOGADO: boolean = false;

const basePath = "/api/v1/configuracoes/ia/chaves";
export class KeyServiceError extends Error {
  constructor(readonly kind: "bloqueado" | "sessao" | "proibido" | "falha") {
    super("Não foi possível concluir a operação de chave.");
  }
}

async function request<T>(
  backendHomologado: boolean,
  userId: string,
  path: string,
  schema: z.ZodType<T>,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  // O suporte precisa estar integrado no cliente único antes de qualquer envio de segredo.
  if (!backendHomologado || !userId || !SENSITIVE_REQUESTS_SUPPORTED)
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

export function createTenantKeyService(backendHomologado = false) {
  const send = <T>(
    userId: string,
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
    signal?: AbortSignal,
  ) => request(backendHomologado, userId, path, schema, body, signal);
  return {
    overview: (userId: string, signal?: AbortSignal) =>
      send(userId, "", KeyOverviewSchema, undefined, signal),
    challenge: (userId: string, acao: KeyAction, provedor: string, signal?: AbortSignal) =>
      send(
        userId,
        "/desafio-mfa",
        KeyChallengeSchema,
        KeyChallengeRequestSchema.parse({ acao, provedor }),
        signal,
      ),
    mutate: async (userId: string, input: KeyMutation, signal?: AbortSignal) => {
      const parsed = KeyMutationSchema.safeParse(input);
      if (!parsed.success) throw new KeyServiceError("falha");
      return send(userId, "/operacoes", KeyMutationResponseSchema, parsed.data, signal);
    },
  };
}

export const tenantKeyService = createTenantKeyService(KEY_BACKEND_HOMOLOGADO);
