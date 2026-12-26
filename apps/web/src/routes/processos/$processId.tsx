import { createFileRoute } from "@tanstack/react-router";
import { ProcessDetailsPage } from "@/modules/legal-process/pages/ProcessDetailsPage";

export const Route = createFileRoute("/processos/$processId")({
  component: ProcessDetailsPage,
});
