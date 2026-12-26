import type { Logger, LogLevel, LogContext } from "./logger";

// Only fixed application messages may reach a log sink. Dynamic messages can
// contain identifiers, URLs or error text even when their context is empty.
const messages = new Set([
  "Global window error",
  "Unhandled promise rejection",
  "Global error handlers installed",
  "CEP não encontrado",
  "Erro ao buscar ViaCEP",
  "Erro BrasilAPI cep",
  "Erro BrasilAPI cnpj",
  "Erro BrasilAPI bank",
  "Erro BrasilAPI ddd",
  "Buscando dados do processo",
  "Password reset request failed",
  "Password reset email sent",
  "Unexpected error during password reset",
  "Password update failed",
  "Password updated successfully",
  "Unexpected error during password update",
  "Boundary caught error",
  "Error listing processes",
]);

const scopes = new Set([
  "GlobalError",
  "ExternalApiService",
  "ForgotPasswordPage",
  "ResetPasswordPage",
  "ErrorBoundary",
  "ReportService",
  "ProcessService",
]);

// No free-form strings, errors, nested objects or arbitrary keys are emitted.
export function sanitizeLogMessage(message: string): string {
  return messages.has(message) ? message : "Application event";
}

export function sanitizeLogScope(scope: string): string {
  return scopes.has(scope) ? scope : "Application";
}

export function sanitizeLogContext(context?: LogContext): LogContext {
  const safe: LogContext = {};
  if (!context || typeof context !== "object") return safe;
  const status = context.status;
  if (typeof status === "number" && Number.isInteger(status) && status >= 100 && status <= 599) {
    safe.status = status;
  }
  const boundary = context.boundary;
  if (boundary === "window_onerror" || boundary === "window_onunhandledrejection") {
    safe.boundary = boundary;
  }
  return safe;
}

export class ConsoleLogger implements Logger {
  private scope: string;
  constructor(scope: string) {
    this.scope = scope;
  }

  private log(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toLocaleTimeString();
    const formatted = `[${timestamp}] [${level.toUpperCase()}] [${sanitizeLogScope(this.scope)}] ${sanitizeLogMessage(message)}`;
    console[level](formatted, sanitizeLogContext(context));
  }

  debug(message: string, context?: LogContext) {
    this.log("debug", message, context);
  }
  info(message: string, context?: LogContext) {
    this.log("info", message, context);
  }
  warn(message: string, context?: LogContext) {
    this.log("warn", message, context);
  }
  error(message: string, context?: LogContext) {
    this.log("error", message, context);
  }
}
