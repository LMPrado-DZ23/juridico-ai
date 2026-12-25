import { ApplicationError } from "./app-error";
import { z } from "zod";

export const normalizeError = (error: unknown): ApplicationError => {
  if (error instanceof ApplicationError) {
    return error;
  }

  if (error instanceof z.ZodError) {
    return ApplicationError.validation("Erro de validação nos dados", error.format());
  }

  // Supabase/PostgREST error check
  if (error != null && typeof error === "object" && "code" in error && "message" in error) {
    const pgError = error as { code: string; message: string };

    // Common Postgres error codes
    if (pgError.code === "23505")
      return new ApplicationError("conflict", "Já existe um registro com estes dados", error);
    if (pgError.code === "PGRST116") return ApplicationError.notFound("Registro não encontrado");
    if (pgError.code === "42501")
      return ApplicationError.forbidden("Permissão negada no banco de dados");
  }

  if (error instanceof Error) {
    return ApplicationError.internal(error.message, error);
  }

  return ApplicationError.internal("Ocorreu um erro inesperado", error);
};
