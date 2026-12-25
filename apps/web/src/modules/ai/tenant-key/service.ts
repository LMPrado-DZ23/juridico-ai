import type { z } from "zod";
import * as apiClient from "@/services/api-client";
import {
  KeyChallengeRequestSchema,
  KeyChallengeSchema,
  KeyMutationResponseSchema,
  KeyMutationSchema,
  KeyOverviewSchema,
  type KeyAction,
  type KeyMutation,
  type Provider,
} from "../../../../../../packages/contracts/src/tenant-key";

const basePath = "/api/v1/configuracoes/ia/chaves";
export class KeyServiceError extends Error {
  constructor(readonly kind: "bloqueado" | "sessao" | "proibido" | "mfa" | "provedor" | "falha") {
    super("Não foi possível concluir a operação de chave.");
  }
}

async function request<T>(
  userId: string,
  path: string,
  schema: z.ZodType<T>,
  body?: unknown,
): Promise<T> {
  // O suporte precisa estar integrado no cliente único antes de qualquer envio de segredo.
  if (!userId || Reflect.get(apiClient, "SENSITIVE_REQUESTS_SUPPORTED") !== true)
    throw new KeyServiceError("bloqueado");
  try {
    const options = {
      schema,
      method: body === undefined ? "GET" : "POST",
      body,
      sensitive: true as const,
      expectedUserId: userId,
    };
    return await apiClient.apiRequest(basePath + path, options);
  } catch (error) {
    if (error instanceof apiClient.ApiClientError) {
      if (error.status === 401 || error.kind === "unauthorized")
        throw new KeyServiceError("sessao");
      if (error.status === 403 || error.kind === "forbidden") throw new KeyServiceError("proibido");
      if (error.status === 409 || error.status === 410) throw new KeyServiceError("mfa");
      if (error.status === 422) throw new KeyServiceError("provedor");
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
  }
}

export const tenantKeyService = {
  overview: (userId: string) => request(userId, "", KeyOverviewSchema),
  challenge: (userId: string, acao: KeyAction, provedor: Provider) =>
    request(
      userId,
      "/desafio-mfa",
      KeyChallengeSchema,
      KeyChallengeRequestSchema.parse({ acao, provedor }),
    ),
  mutate: (userId: string, input: KeyMutation) =>
    request(userId, "/operacoes", KeyMutationResponseSchema, KeyMutationSchema.parse(input)),
};
