import type { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  KeyChallengeRequestSchema,
  KeyChallengeSchema,
  KeyMutationResponseSchema,
  KeyMutationSchema,
  KeyOverviewSchema,
  type KeyAction,
  type KeyMutation,
  type Provider,
} from "./contracts";

// Rotas propostas para integração futura. Nenhum identificador de empresa é enviado.
const basePath = "/api/v1/configuracoes/ia/chaves";
export class KeyServiceError extends Error {
  constructor(readonly kind: "bloqueado" | "proibido" | "mfa" | "provedor" | "falha") {
    super("Não foi possível concluir a operação de chave.");
  }
}

function endpoint(path: string): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) return basePath + path;
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new KeyServiceError("bloqueado");
  }
  const local = import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.protocol !== "https:" && !(local && url.protocol === "http:"))
  ) {
    throw new KeyServiceError("bloqueado");
  }
  return configured.replace(/\/+$/, "") + basePath + path;
}

async function request<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.access_token) throw new KeyServiceError("proibido");
    const response = await fetch(endpoint(path), {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    // Não ler mensagens do provedor ou anexar corpos a exceções.
    if (!response.ok) {
      if (
        response.status === 404 ||
        response.status === 405 ||
        response.status === 501 ||
        response.status === 503
      )
        throw new KeyServiceError("bloqueado");
      if (response.status === 401 || response.status === 403) throw new KeyServiceError("proibido");
      if (response.status === 409 || response.status === 410) throw new KeyServiceError("mfa");
      if (response.status === 422) throw new KeyServiceError("provedor");
      throw new KeyServiceError("falha");
    }
    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) throw new KeyServiceError("bloqueado");
    return parsed.data;
  } catch (error) {
    if (error instanceof KeyServiceError) throw error;
    throw new KeyServiceError("bloqueado");
  }
}

export const tenantKeyService = {
  overview: () => request("", KeyOverviewSchema),
  challenge: (acao: KeyAction, provedor: Provider) =>
    request(
      "/desafio-mfa",
      KeyChallengeSchema,
      KeyChallengeRequestSchema.parse({ acao, provedor }),
    ),
  mutate: (input: KeyMutation) =>
    request("/operacoes", KeyMutationResponseSchema, KeyMutationSchema.parse(input)),
};
