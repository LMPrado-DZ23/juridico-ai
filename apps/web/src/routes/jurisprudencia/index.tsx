import { createFileRoute } from "@tanstack/react-router";
import JurisprudencePage from "@/modules/jurisprudence/pages/JurisprudencePage";

export const Route = createFileRoute("/jurisprudencia/")({
  component: JurisprudencePage,
});
