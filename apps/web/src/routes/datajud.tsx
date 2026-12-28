import { createFileRoute } from "@tanstack/react-router";
import { DatajudConsultaPage } from "@/modules/datajud/DatajudConsultaPage";

export const Route = createFileRoute("/datajud")({
  component: DatajudConsultaPage,
});
