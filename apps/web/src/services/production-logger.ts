/** Telemetria do navegador não grava trilhas de auditoria diretamente no banco. */
class ProductionLogger {
  async log(level: "INFO" | "WARN" | "ERROR" | "FATAL", _message: string, _context: unknown = {}) {
    // Dados de contexto podem conter informações jurídicas e pessoais.
    if (import.meta.env.DEV) console.debug(`[DZ23] ${level}`);
  }

  info(message: string, context?: unknown) {
    void this.log("INFO", message, context);
  }
  warn(message: string, context?: unknown) {
    void this.log("WARN", message, context);
  }
  error(message: string, context?: unknown) {
    void this.log("ERROR", message, context);
  }
}

export const logger = new ProductionLogger();
