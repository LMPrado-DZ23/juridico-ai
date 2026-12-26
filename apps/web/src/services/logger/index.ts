import { Logger, LogLevel, LogContext } from "./logger";
import {
  ConsoleLogger,
  sanitizeLogContext,
  sanitizeLogMessage,
  sanitizeLogScope,
} from "./console-logger";

// Note: In local dev, we use console logger.
// In a real worker env, we might pipe to a structured log drain.
export class ServerLogger implements Logger {
  constructor(private scope: string) {}

  private log(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      scope: sanitizeLogScope(this.scope),
      message: sanitizeLogMessage(message),
      context: sanitizeLogContext(context),
    };

    // In workers, console.log is usually captured as a structured log
    console.log(JSON.stringify(logEntry));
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

export const getLogger = (scope: string): Logger => {
  if (typeof window === "undefined") {
    return new ServerLogger(scope);
  }
  return new ConsoleLogger(scope);
};
