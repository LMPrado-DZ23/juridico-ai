import { getLogger } from "@/services/logger";
import { ReportType, ExportFormat, ReportFilters } from "../types";

const logger = getLogger("ReportService");

const unavailable = (type: ReportType, operation: string): never => {
  throw new Error(
    `${operation} de relatórios (${type}) indisponível: a API FastAPI tenant-scoped ainda não fornece um arquivo validado nem um contrato operacional.`,
  );
};

export const reportService = {
  async generateData(type: ReportType, _filters: ReportFilters) {
    logger.info(`Report data requested: ${type}`);
    return unavailable(type, "Leitura");
  },

  async exportReport(type: ReportType, format: ExportFormat, _filters: ReportFilters) {
    logger.info(`Report export requested: ${type} as ${format}`);
    return unavailable(type, "Exportação");
  },
};
