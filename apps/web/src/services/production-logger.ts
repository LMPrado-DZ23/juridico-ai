// Diagnóstico local. A auditoria exige um contrato autenticado no servidor.
class ProductionLogger {
  info(message: string, _context?: unknown) {
    this.debug("INFO", message);
  }
  warn(message: string, _context?: unknown) {
    this.debug("WARN", message);
  }
  error(message: string, _context?: unknown) {
    this.debug("ERROR", message);
  }

  private debug(level: string, message: string) {
    if (import.meta.env.DEV) console.debug(`[${level}] ${message}`);
  }
}
export const logger = new ProductionLogger();
