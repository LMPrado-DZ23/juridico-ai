import { z } from "zod";
import { supabase, legacySessionSignal } from "@/integrations/supabase/client";

// A única leitura legada permitida é a sessão em memória.
async function getLegacyAccessToken(expectedUserId?: string): Promise<string | undefined> {
  if (
    !import.meta.env.VITE_SUPABASE_URL ||
    !(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)
  ) {
    if (expectedUserId) throw new ApiClientError("unauthorized", "Sua sessão precisa ser renovada.", 401);
    return undefined;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new ApiClientError(
      "unauthorized",
      "Sua sessão não pôde ser validada.",
      401,
      undefined,
      error,
    );
  }
  if (expectedUserId && (!data.session?.access_token || data.session.user?.id !== expectedUserId)) {
    throw new ApiClientError("unauthorized", "A identidade da sessão mudou.", 401);
  }
  return data.session?.access_token;
}

export const API_ERROR_KINDS = [
  "unauthorized",
  "forbidden",
  "not_found",
  "conflict",
  "validation",
  "expired",
  "payload_too_large",
  "rate_limited",
  "server",
  "offline",
  "aborted",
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
  expectedUserId?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
};

export type ApiBinaryRequestOptions<T> = Omit<RequestInit, "body" | "headers" | "signal"> & {
  body: BodyInit;
  headers?: HeadersInit;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
};
export type SignedBinaryRequestOptions = Omit<RequestInit, "body" | "headers" | "signal"> & {
  body: BodyInit;
  headers?: HeadersInit;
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
  let decoded = path.split(/[?#]/, 1)[0] ?? "";
  try {
    for (let i = 0; i < 5; i++) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
    if (
      /%[0-9a-f]{2}/i.test(decoded) ||
      decoded.includes("\\") ||
      decoded.split("/").some((part) => part === ".." || part === ".") ||
      decoded.startsWith("//")
    )
      throw new Error();
  } catch {
    throw new ApiClientError("validation", "Caminho da API inválido.");
  }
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
    case 410:
      return new ApiClientError("expired", message, 410, undefined, body);
    case 422:
      return new ApiClientError("validation", message, 422, undefined, body);
    case 413:
      return new ApiClientError("payload_too_large", message, 413, undefined, body);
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
  if (contentType.includes("json") || contentType.includes("+json")) {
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
  const { schema, body, headers, signal, expectedUserId, timeoutMs = 15_000, ...requestInit } = options;
  const url = requestUrl(path);
  const controller = new AbortController();
  const sessionSignal = legacySessionSignal();
  const abortSession = () => controller.abort();
  sessionSignal.addEventListener("abort", abortSession, { once: true });
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => controller.abort();

  if (signal) {
    if (signal.aborted) controller.abort();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }

  try {
    let response: Response;
    try {
      const token = await getLegacyAccessToken(expectedUserId);
      if (controller.signal.aborted)
        throw new ApiClientError(
          signal?.aborted || sessionSignal.aborted ? "aborted" : "offline",
          "A solicitação foi interrompida.",
        );

      response = await fetch(url, {
        ...requestInit,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: expectedUserId ? "omit" : "include",
        headers: {
          Accept: "application/json",
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...headers,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof ApiClientError) throw error;
      if (controller.signal.aborted) {
        throw new ApiClientError(
          signal?.aborted || sessionSignal.aborted ? "aborted" : "offline",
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
    sessionSignal.removeEventListener("abort", abortSession);
  }
}

async function authenticatedFetch(
  url: string,
  options: Omit<RequestInit, "headers" | "signal"> & {
    headers?: HeadersInit;
    signal?: AbortSignal;
    timeoutMs: number;
  },
): Promise<Response> {
  const { headers, signal, timeoutMs, ...requestInit } = options;
  const controller = new AbortController();
  const sessionSignal = legacySessionSignal();
  const abortSession = () => {
    callerAborted = true;
    controller.abort();
  };
  sessionSignal.addEventListener("abort", abortSession, { once: true });
  let callerAborted = false;
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => {
    callerAborted = true;
    controller.abort();
  };
  if (signal) {
    if (signal.aborted) abortFromCaller();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }
  try {
    const token = await getLegacyAccessToken();
    if (controller.signal.aborted)
      throw new ApiClientError(
        callerAborted ? "aborted" : "offline",
        "A solicitação foi interrompida.",
      );
    try {
      return await fetch(url, {
        ...requestInit,
        credentials: "include",
        headers: {
          Accept: "application/json",
          ...headers,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: controller.signal,
      });
    } catch (error) {
      if (callerAborted)
        throw new ApiClientError(
          "aborted",
          "A solicitação foi cancelada.",
          undefined,
          undefined,
          error,
        );
      throw new ApiClientError(
        "offline",
        "Não foi possível alcançar o serviço.",
        undefined,
        undefined,
        error,
      );
    }
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
    sessionSignal.removeEventListener("abort", abortSession);
  }
}
function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  return readBody(response).then((body) => {
    if (!response.ok) throw errorForStatus(response, body);
    const parsed = schema.safeParse(body);
    if (!parsed.success)
      throw new ApiClientError(
        "invalid_response",
        "A resposta da API não corresponde ao contrato esperado.",
        response.status,
        undefined,
        parsed.error,
      );
    return parsed.data;
  });
}
export async function apiBinaryRequest<T>(
  path: string,
  options: ApiBinaryRequestOptions<T>,
): Promise<T> {
  const { schema, body, headers, signal, timeoutMs = 60_000, ...requestInit } = options;
  const response = await authenticatedFetch(requestUrl(path), {
    ...requestInit,
    body,
    headers: { "Content-Type": "application/octet-stream", ...headers },
    signal,
    timeoutMs,
  });
  return parseResponse(response, schema);
}
function signedUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new ApiClientError("validation", "A URL assinada não é válida.");
  }
  const localDevelopment =
    import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (
    parsed.username ||
    parsed.password ||
    parsed.hash ||
    (parsed.protocol !== "https:" && !localDevelopment)
  )
    throw new ApiClientError("validation", "A URL assinada precisa usar HTTPS sem credenciais.");
  return parsed.toString();
}
export async function signedBinaryRequest(
  url: string,
  options: SignedBinaryRequestOptions,
): Promise<Response> {
  const { body, headers, signal, timeoutMs = 60_000, ...requestInit } = options;
  const controller = new AbortController();
  let callerAborted = false;
  const sessionSignal = legacySessionSignal();
  const abortSession = () => {
    callerAborted = true;
    controller.abort();
  };
  sessionSignal.addEventListener("abort", abortSession, { once: true });
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const abortFromCaller = () => {
    callerAborted = true;
    controller.abort();
  };
  if (signal) {
    if (signal.aborted) abortFromCaller();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }
  try {
    let response: Response;
    try {
      response = await fetch(signedUrl(url), {
        ...requestInit,
        body,
        credentials: "omit",
        headers,
        signal: controller.signal,
      });
    } catch (error) {
      if (callerAborted)
        throw new ApiClientError(
          "aborted",
          "A solicitação foi cancelada.",
          undefined,
          undefined,
          error,
        );
      throw new ApiClientError(
        "offline",
        "Não foi possível alcançar o storage assinado.",
        undefined,
        undefined,
        error,
      );
    }
    if (!response.ok) throw errorForStatus(response, await readBody(response));
    return response;
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
    sessionSignal.removeEventListener("abort", abortSession);
  }
}
