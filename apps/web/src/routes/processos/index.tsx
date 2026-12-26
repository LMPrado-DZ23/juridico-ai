import { createFileRoute } from "@tanstack/react-router";
import { ProcessesListPage } from "@/modules/legal-process/pages/ProcessesListPage";

export const Route = createFileRoute("/processos/")({
  component: ProcessesListPage,
});
