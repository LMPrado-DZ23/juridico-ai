import { createFileRoute } from "@tanstack/react-router";
import { AgendaPage } from "@/modules/agenda/pages/AgendaPage";

export const Route = createFileRoute("/agenda/")({
  component: AgendaPage,
});
