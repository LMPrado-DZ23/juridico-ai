import { Logger, LogLevel, LogContext } from "./logger";

/**
 * Browser Console Logger Implementation
 */
export class ConsoleLogger implements Logger {
  private scope: string;

  constructor(scope: string) {
    this.scope = scope;
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toLocaleTimeString();
    return `[${timestamp}] [${level.toUpperCase()}] [${this.scope}] ${message}`;
  }

  private log(level: LogLevel, message: string, context?: LogContext) {
    // Force logs to be visible in all environments for P0 debugging
    const formattedMessage = this.formatMessage(level, message);

    // Always prefix critical auth/app logs
    const criticalKeywords = [
      "PROFILE",
      "SESSION",
      "LOGIN",
      "AUTH",
      "APP_READY",
      "PERMISSIONS",
      "COMMAND_CENTER",
      "useAuth",
      "DEBUG",
    ];
    const contextStr = typeof context === "string" ? context : JSON.stringify(context || {});

    if (criticalKeywords.some((kw) => message.includes(kw) || contextStr.includes(kw))) {
      console.log(`[P0_DEBUG] ${formattedMessage}`, context || "");
    }

    switch (level) {
      case "debug":
        console.debug(formattedMessage, context || "");
        break;
      case "info":
        console.info(formattedMessage, context || "");
        break;
      case "warn":
        console.warn(formattedMessage, context || "");
        break;
      case "error":
        console.error(formattedMessage, context || "");
        break;
    }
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
