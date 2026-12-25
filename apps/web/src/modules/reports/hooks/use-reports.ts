import { useMutation } from "@tanstack/react-query";
import { reportService } from "../services/report-service";
import { ReportType, ExportFormat, ReportFilters } from "../types";
import { toast } from "sonner";

export function useExportReport() {
  return useMutation({
    mutationFn: ({
      type,
      format,
      filters,
    }: {
      type: ReportType;
      format: ExportFormat;
      filters: ReportFilters;
    }) => reportService.exportReport(type, format, filters),
    onSuccess: (_, variables) => {
      toast.success(
        `Relatório de ${variables.type} exportado com sucesso em ${variables.format.toUpperCase()}`,
      );
    },
    onError: (error: unknown) => {
      toast.error("Erro ao exportar relatório", {
        description: error instanceof Error ? error.message : "Erro desconhecido",
      });
    },
  });
}
