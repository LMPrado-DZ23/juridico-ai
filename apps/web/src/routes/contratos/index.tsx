import { createFileRoute } from "@tanstack/react-router";
import { ContractsListPage } from "@/modules/contracts/pages/ContractsListPage";

export const Route = createFileRoute("/contratos/")({
  component: ContractsListPage,
});
