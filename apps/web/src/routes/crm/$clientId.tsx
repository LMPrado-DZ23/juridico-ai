import { createFileRoute } from "@tanstack/react-router";
import { ClientDetailsPage } from "@/modules/crm/pages/ClientDetailsPage";

export const Route = createFileRoute("/crm/$clientId")({
  component: ClientDetailsPage,
});
