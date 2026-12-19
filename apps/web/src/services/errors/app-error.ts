import { AppError, AppErrorType } from "@/types/result";

export class ApplicationError extends Error implements AppError {
  constructor(
    public type: AppErrorType,
    public message: string,
    public originalError?: unknown,
    public code?: string,
  ) {
    super(message);
    this.name = "ApplicationError";
  }

  static validation(message: string, originalError?: unknown) {
    return new ApplicationError("validation", message, originalError);
  }

  static notFound(message: string) {
    return new ApplicationError("not_found", message);
  }

  static unauthorized(message = "Não autorizado") {
    return new ApplicationError("unauthorized", message);
  }

  static forbidden(message = "Acesso negado") {
    return new ApplicationError("forbidden", message);
  }

  static internal(message = "Erro interno do servidor", originalError?: unknown) {
    return new ApplicationError("internal", message, originalError);
  }
}
