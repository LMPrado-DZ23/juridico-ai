import { ApiClientError } from "@/services/api-client";

export const GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE =
  "Integração indisponível até o backend OAuth autorizado responder.";

export type GoogleErrorKind =
  | "indisponivel"
  | "cancelado"
  | "provedor"
  | "redirect"
  | "sessao_expirada"
  | "token_expirado"
  | "revogado"
  | "sem_permissao"
  | "conflito"
  | "desconhecido";

export class GoogleIntegrationError extends Error {
  readonly name = "GoogleIntegrationError";

  constructor(
    readonly kind: GoogleErrorKind,
    message: string = GOOGLE_INTEGRATION_UNAVAILABLE_MESSAGE,
    readonly cause?: unknown,
  ) {
    super(message);
  }
}

export function toGoogleIntegrationError(error: unknown): GoogleIntegrationError {
  if (error instanceof GoogleIntegrationError) return error;
  if (error instanceof ApiClientError) {
    const kind: GoogleErrorKind =
      error.kind === "unauthorized"
        ? "sessao_expirada"
        : error.kind === "forbidden"
          ? "sem_permissao"
          : error.kind === "conflict"
            ? "conflito"
            : error.kind === "unavailable" || error.kind === "offline" || error.kind === "server"
              ? "indisponivel"
              : "provedor";
    return new GoogleIntegrationError(kind, error.message, error);
  }
  return new GoogleIntegrationError(
    "desconhecido",
    "Não foi possível concluir a operação Google.",
    error,
  );
}
