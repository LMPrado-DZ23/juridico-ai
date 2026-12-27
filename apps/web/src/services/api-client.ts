import { z } from "zod";
import { supabase, legacySessionSignal } from "@/integrations/supabase/client";
import { isRejectedLegacySession } from "./auth/legacy-errors";

// A única leitura legada permitida é a sessão em memória.
async function getLegacyAccessToken(expectedUserId?: string): Promise<string | undefined> {
  if (
    !import.meta.env.VITE_SUPABASE_URL ||
    !(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY)
  ) {
    if (expectedUserId !== undefined)
      throw new ApiClientError("unauthorized", "Sessão indisponível.", 401);
    return undefined;
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    if (!isRejectedLegacySession(error)) {
      throw new ApiClientError("offline", "Não foi possível verificar a sessão agora.");
    }
    throw new ApiClientError("unauthorized", "Sua sessão não pôde ser validada.", 401, undefined);
  }
  if (
    expectedUserId !== undefined &&
    (!data.session?.access_token || data.session.user?.id !== expectedUserId)
  )
    throw new ApiClientError("unauthorized", "A identidade da sessão mudou.", 401);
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
  "timeout",
  "unavailable",
  "invalid_response",
] as const;

export type ApiErrorKind = (typeof API_ERROR_KINDS)[number];

export class ApiClientError extends Error {
  readonly name = "ApiClientError";
  readonly cause?: unknown;

  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
    readonly retryAfter?: string,
    cause?: unknown,
  ) {
    super(message);
    if (cause !== undefined) this.cause = cause;
  }
}

type JsonRequestOptions<T> = Omit<RequestInit, "body" | "headers" | "signal"> & {
  body?: unknown;
  headers?: HeadersInit;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
  expectedUserId?: string;
};

/** Contrato usado por operações que manipulam segredos, inclusive RQ48. */
export const SENSITIVE_REQUESTS_SUPPORTED = true;
export type ApiRequestOptions<T> = JsonRequestOptions<T> &
  ({ sensitive: true; expectedUserId: string } | { sensitive?: false; expectedUserId?: string });

export type ApiBinaryRequestOptions<T> = Omit<RequestInit, "body" | "headers" | "signal"> & {
  body: BodyInit;
  headers?: HeadersInit;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
  expectedUserId?: string;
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

function errorForStatus(response: Response): ApiClientError {
  // O corpo de erro pode conter dados pessoais ou valores enviados pelo usuário.
  const message = `A API respondeu com status ${response.status}.`;

  switch (response.status) {
    case 400:
      return new ApiClientError("validation", message, 400);
    case 401:
      return new ApiClientError("unauthorized", "Sua sessão precisa ser renovada.", 401, undefined);
    case 403:
      return new ApiClientError(
        "forbidden",
        "Você não tem permissão para esta operação.",
        403,
        undefined,
      );
    case 404:
      return new ApiClientError(
        "not_found",
        "O recurso solicitado não foi encontrado.",
        404,
        undefined,
      );
    case 409:
      return new ApiClientError("conflict", message, 409);
    case 410:
      return new ApiClientError("expired", message, 410);
    case 422:
      return new ApiClientError("validation", message, 422);
    case 413:
      return new ApiClientError("payload_too_large", message, 413);
    case 429:
      return new ApiClientError(
        "rate_limited",
        "Limite temporário atingido. Tente novamente mais tarde.",
        429,
        response.headers.get("Retry-After") ?? undefined,
      );
    default:
      if (response.status >= 500) {
        return new ApiClientError(
          "server",
          "O serviço está indisponível no momento.",
          response.status,
        );
      }
      return new ApiClientError("unavailable", message, response.status);
  }
}

function waitForToken<T>(token: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException("Solicitacao cancelada.", "AbortError"));
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
    token.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  if (response.status === 401 || response.status === 403) return undefined;
  const contentType = response.headers.get("content-type") ?? "";
  try {
    return contentType.includes("json") ? await response.json() : await response.text();
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new ApiClientError(
        "invalid_response",
        "A resposta da API não contém JSON válido.",
        response.status,
      );
    throw error;
  }
}

function interruption(signal: AbortSignal | undefined, session: AbortSignal, timedOut: boolean) {
  if (signal?.aborted || session.aborted)
    return new ApiClientError("aborted", "A solicitação foi cancelada.");
  if (timedOut) return new ApiClientError("timeout", "O tempo limite da solicitação foi excedido.");
  return undefined;
}

function transportError(error: unknown) {
  void error;
  return new ApiClientError("offline", "Não foi possível alcançar o serviço.");
}

/**
 * Cliente único para a API FastAPI. O frontend nunca decide tenant, permissão,
 * MFA ou estado de negócio; apenas envia a requisição autenticada e valida a
 * resposta devolvida pelo servidor.
 */
// Nenhum texto, corpo, erro do transporte ou detalhe Zod atravessa esta fronteira.
function sensitiveError(kind: ApiErrorKind, status?: number) {
  return new ApiClientError(kind, "Não foi possível concluir a solicitação sensível.", status);
}

async function sensitiveApiRequest<T>(path: string, options: JsonRequestOptions<T>): Promise<T> {
  const {
    schema,
    body,
    headers,
    signal,
    expectedUserId,
    timeoutMs = 15_000,
    ...requestInit
  } = options;
  if (typeof expectedUserId !== "string" || !expectedUserId.trim())
    throw sensitiveError("unauthorized", 401);

  const controller = new AbortController();
  let sessionSignal: AbortSignal | undefined;
  const abort = () => controller.abort();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  try {
    const url = requestUrl(path);
    sessionSignal = legacySessionSignal();
    if (signal?.aborted || sessionSignal.aborted) abort();
    signal?.addEventListener("abort", abort, { once: true });
    sessionSignal.addEventListener("abort", abort, { once: true });
    timer = setTimeout(() => {
      timedOut = true;
      abort();
    }, timeoutMs);
    const token = await waitForToken(getLegacyAccessToken(expectedUserId), controller.signal);
    if (!token) throw sensitiveError("unauthorized", 401);
    if (controller.signal.aborted) throw sensitiveError("aborted");
    const requestHeaders = new Headers(headers);
    requestHeaders.set("Accept", "application/json");
    requestHeaders.set("Authorization", `Bearer ${token}`);
    if (body !== undefined) requestHeaders.set("Content-Type", "application/json");
    const response = await fetch(url, {
      ...requestInit,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: requestHeaders,
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      signal: controller.signal,
    });
    if (controller.signal.aborted) throw sensitiveError("aborted");
    // Não ler respostas de erro, inclusive cabeçalhos que possam ecoar dados.
    if (!response.ok) {
      const status = response.status;
      const kind: ApiErrorKind =
        status === 400
          ? "validation"
          : status === 401
            ? "unauthorized"
            : status === 403
              ? "forbidden"
              : status === 404
                ? "not_found"
                : status === 409
                  ? "conflict"
                  : status === 410
                    ? "expired"
                    : status === 422
                      ? "validation"
                      : status === 429
                        ? "rate_limited"
                        : status === 413
                          ? "payload_too_large"
                          : status >= 500
                            ? "server"
                            : "unavailable";
      throw sensitiveError(kind, status);
    }
    // O transporte ou a leitura podem concluir mesmo após o cancelamento.
    const payload = await readBody(response);
    if (controller.signal.aborted || signal?.aborted || sessionSignal.aborted)
      throw sensitiveError("aborted");
    const parsed = schema.safeParse(payload);
    if (controller.signal.aborted || signal?.aborted || sessionSignal.aborted)
      throw sensitiveError("aborted");
    if (!parsed.success) throw sensitiveError("invalid_response", response.status);
    return parsed.data;
  } catch (error) {
    if (controller.signal.aborted)
      throw sensitiveError(
        signal?.aborted || sessionSignal?.aborted ? "aborted" : timedOut ? "timeout" : "offline",
      );
    if (error instanceof ApiClientError) {
      const kind = API_ERROR_KINDS.includes(error.kind) ? error.kind : "unavailable";
      const status =
        typeof error.status === "number" && error.status >= 100 && error.status <= 599
          ? error.status
          : undefined;
      throw sensitiveError(kind, status);
    }
    throw sensitiveError("offline");
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
    sessionSignal?.removeEventListener("abort", abort);
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions<T>): Promise<T> {
  const { sensitive, ...request } = options;
  return sensitive ? sensitiveApiRequest(path, request) : standardApiRequest(path, request);
}

async function standardApiRequest<T>(path: string, options: JsonRequestOptions<T>): Promise<T> {
  const {
    schema,
    body,
    headers,
    signal,
    expectedUserId,
    timeoutMs = 15_000,
    ...requestInit
  } = options;
  const url = requestUrl(path);
  const controller = new AbortController();
  const sessionSignal = legacySessionSignal();
  const abortSession = () => controller.abort();
  if (sessionSignal.aborted) abortSession();
  sessionSignal.addEventListener("abort", abortSession, { once: true });
  let timedOut = false;
  const timeout = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => controller.abort();

  if (signal) {
    if (signal.aborted) controller.abort();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }

  try {
    let response: Response;
    try {
      const token = await waitForToken(getLegacyAccessToken(expectedUserId), controller.signal);
      if (controller.signal.aborted)
        throw new ApiClientError(
          signal?.aborted || sessionSignal.aborted ? "aborted" : "offline",
          "A solicitação foi interrompida.",
        );

      response = await fetch(url, {
        ...requestInit,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: expectedUserId !== undefined ? "omit" : "include",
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
        );
      }
      throw new ApiClientError(
        "offline",
        "Não foi possível alcançar o serviço. Verifique sua conexão.",
      );
    }

    const beforeRead = interruption(signal, sessionSignal, timedOut);
    if (beforeRead) throw beforeRead;
    if (!response.ok) throw errorForStatus(response);
    const responseBody = await readBody(response);
    const afterRead = interruption(signal, sessionSignal, timedOut);
    if (afterRead) throw afterRead;

    const parsed = schema.safeParse(responseBody);
    const afterValidation = interruption(signal, sessionSignal, timedOut);
    if (afterValidation) throw afterValidation;
    if (!parsed.success) {
      throw new ApiClientError(
        "invalid_response",
        "A resposta da API não corresponde ao contrato esperado.",
        response.status,
      );
    }
    return parsed.data;
  } catch (error) {
    const interrupted = interruption(signal, sessionSignal, timedOut);
    if (interrupted) throw interrupted;
    if (error instanceof ApiClientError) throw error;
    throw transportError(error);
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
    sessionSignal.removeEventListener("abort", abortSession);
  }
}

async function authenticatedFetch<T>(
  url: string,
  options: Omit<RequestInit, "headers" | "signal"> & {
    headers?: HeadersInit;
    signal?: AbortSignal;
    timeoutMs: number;
    expectedUserId?: string;
  },
  schema: z.ZodType<T>,
): Promise<T> {
  const { headers, signal, timeoutMs, expectedUserId, ...requestInit } = options;
  const controller = new AbortController();
  const sessionSignal = legacySessionSignal();
  const abort = () => controller.abort();
  if (signal?.aborted || sessionSignal.aborted) abort();
  signal?.addEventListener("abort", abort, { once: true });
  sessionSignal.addEventListener("abort", abort, { once: true });
  let timedOut = false;
  const timeout = globalThis.setTimeout(() => {
    timedOut = true;
    abort();
  }, timeoutMs);
  try {
    const token = await waitForToken(getLegacyAccessToken(expectedUserId), controller.signal);
    const interrupted = interruption(signal, sessionSignal, timedOut);
    if (interrupted) throw interrupted;
    const response = await fetch(url, {
      ...requestInit,
      credentials: expectedUserId !== undefined ? "omit" : "include",
      headers: {
        Accept: "application/json",
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: controller.signal,
    });
    const beforeRead = interruption(signal, sessionSignal, timedOut);
    if (beforeRead) throw beforeRead;
    const result = await parseResponse(response, schema, () =>
      interruption(signal, sessionSignal, timedOut),
    );
    const afterValidation = interruption(signal, sessionSignal, timedOut);
    if (afterValidation) throw afterValidation;
    return result;
  } catch (error) {
    const interrupted = interruption(signal, sessionSignal, timedOut);
    if (interrupted) throw interrupted;
    if (error instanceof ApiClientError) throw error;
    throw transportError(error);
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
    sessionSignal.removeEventListener("abort", abort);
  }
}
function parseResponse<T>(
  response: Response,
  schema: z.ZodType<T>,
  checkInterruption: () => ApiClientError | undefined,
): Promise<T> {
  if (!response.ok) return Promise.reject(errorForStatus(response));
  return readBody(response).then((body) => {
    const interrupted = checkInterruption();
    if (interrupted) throw interrupted;
    const parsed = schema.safeParse(body);
    if (!parsed.success)
      throw new ApiClientError(
        "invalid_response",
        "A resposta da API não corresponde ao contrato esperado.",
        response.status,
      );
    return parsed.data;
  });
}
export async function apiBinaryRequest<T>(
  path: string,
  options: ApiBinaryRequestOptions<T>,
): Promise<T> {
  const {
    schema,
    body,
    headers,
    signal,
    expectedUserId,
    timeoutMs = 60_000,
    ...requestInit
  } = options;
  return authenticatedFetch(
    requestUrl(path),
    {
      ...requestInit,
      body,
      expectedUserId,
      headers: { "Content-Type": "application/octet-stream", ...headers },
      signal,
      timeoutMs,
    },
    schema,
  );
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
  const sessionSignal = legacySessionSignal();
  const abortSession = () => {
    controller.abort();
  };
  if (sessionSignal.aborted) abortSession();
  sessionSignal.addEventListener("abort", abortSession, { once: true });
  let timedOut = false;
  const timeout = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => {
    controller.abort();
  };
  if (signal) {
    if (signal.aborted) abortFromCaller();
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }
  try {
    // O consumidor utiliza apenas os cabeçalhos da resposta de upload.
    const response = await fetch(signedUrl(url), {
      ...requestInit,
      body,
      credentials: "omit",
      headers,
      signal: controller.signal,
    });
    const interrupted = interruption(signal, sessionSignal, timedOut);
    if (interrupted) throw interrupted;
    if (!response.ok) throw errorForStatus(response);
    return response;
  } catch (error) {
    const interrupted = interruption(signal, sessionSignal, timedOut);
    if (interrupted) throw interrupted;
    if (error instanceof ApiClientError) throw error;
    throw transportError(error);
  } finally {
    globalThis.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
    sessionSignal.removeEventListener("abort", abortSession);
  }
}
