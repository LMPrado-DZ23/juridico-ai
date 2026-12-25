import { createFileRoute } from "@tanstack/react-router";
import { FinanceDashboardPage } from "@/modules/finance/pages/FinanceDashboardPage";

export const Route = createFileRoute("/financeiro/")({
  component: FinanceDashboardPage,
});
