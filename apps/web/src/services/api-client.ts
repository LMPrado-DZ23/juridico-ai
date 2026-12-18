import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const API_ERROR_KINDS = [
  "unauthorized",
  "forbidden",
  "not_found",
  "conflict",
  "validation",
  "rate_limited",
  "server",
  "offline",
  "unavailable",
  "invalid_response",
] as const;

export type ApiErrorKind = (typeof API_ERROR_KINDS)[number];

export class ApiClientError extends Error {
  readonly name = "ApiClientError";

  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
    readonly retryAfter?: string,
    readonly cause?: unknown,
  ) {
    super(message);
  }
}

export type ApiRequestOptions<T> = Omit<RequestInit, "body" | "headers" | "signal"> & {
  body?: unknown;
  headers?: HeadersInit;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
};

function apiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) return "";
  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    throw new ApiClientError("validation", "A base da API não é válida.");
  }
  const localDevelopment =
    import.meta.env.DEV && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  if (parsed.username || parsed.password || (parsed.protocol !== "https:" && !localDevelopment)) {
    throw new ApiClientError(
      "validation",
      "A base da API precisa usar uma origem HTTPS permitida.",
    );
  }
  return parsed.toString().replace(/\/+$/, "");
}

function requestUrl(path: string): string {
  if (
    /^https?:\/\//i.test(path) ||
    path.startsWith("//") ||
    path.includes("\\") ||
    [...path].some((character) => {
      const code = character.charCodeAt(0);
      return code < 0x20 || code === 0x7f;
    })
  ) {
    throw new ApiClientError("validation", "A URL absoluta não é permitida pelo cliente da API.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiBaseUrl()}${normalizedPath}`;
}

function errorForStatus(response: Response, body: unknown): ApiClientError {
  const detail =
    typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string"
      ? body.detail
      : undefined;
  const message = detail ?? `A API respondeu com status ${response.status}.`;

  switch (response.status) {
    case 401:
      return new ApiClientError(
        "unauthorized",
        "Sua sessão precisa ser renovada.",
        401,
        undefined,
        body,
      );
    case 403:
      return new ApiClientError(
        "forbidden",
        "Você não tem permissão para esta operação.",
        403,
        undefined,
        body,
      );
    case 404:
      return new ApiClientError(
        "not_found",
        "O recurso solicitado não foi encontrado.",
        404,
        undefined,
        body,
      );
    case 409:
      return new ApiClientError("conflict", message, 409, undefined, body);
    case 422:
      return new ApiClientError("validation", message, 422, undefined, body);
    case 429:
      return new ApiClientError(
        "rate_limited",
        "Limite temporário atingido. Tente novamente mais tarde.",
        429,
        response.headers.get("Retry-After") ?? undefined,
        body,
      );
    default:
      if (response.status >= 500) {
        return new ApiClientError(
          "server",
          "O serviço está indisponível no momento.",
          response.status,
          undefined,
          body,
        );
      }
      return new ApiClientError("unavailable", message, response.status, undefined, body);
  }
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json().catch(() => undefined);
  }
  return response.text().catch(() => undefined);
}

/**
 * Cliente único para a API FastAPI. O frontend nunca decide tenant, permissão,
 * MFA ou estado de negócio; apenas envia a requisição autenticada e valida a
 * resposta devolvida pelo servidor.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions<T>): Promise<T> {
  const { schema, body, headers, signal, timeoutMs = 15_000, ...requestInit } = options;
  const url = requestUrl(path);
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => controller.abort();

  if (signal) {
    if (signal.aborted) controller.abort();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }

  try {
    let response: Response;
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) {
        throw new ApiClientError(
          "unauthorized",
          "Sua sessão não pôde ser validada.",
          401,
          undefined,
          sessionError,
        );
      }

      response = await fetch(url, {
        ...requestInit,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...headers,
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof ApiClientError) throw error;
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new ApiClientError(
          "offline",
          "A solicitação foi interrompida ou excedeu o tempo limite.",
          undefined,
          undefined,
          error,
        );
      }
      throw new ApiClientError(
        "offline",
        "Não foi possível alcançar o serviço. Verifique sua conexão.",
        undefined,
        undefined,
        error,
      );
    }

    const responseBody = await readBody(response);
    if (!response.ok) throw errorForStatus(response, responseBody);

    const parsed = schema.safeParse(responseBody);
    if (!parsed.success) {
      throw new ApiClientError(
        "invalid_response",
        "A resposta da API não corresponde ao contrato esperado.",
        response.status,
        undefined,
        parsed.error,
      );
    }
    return parsed.data;
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}
