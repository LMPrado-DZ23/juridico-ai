import { createFileRoute } from "@tanstack/react-router";
import { CRMPage } from "@/modules/crm/pages/CRMPage";

export const Route = createFileRoute("/crm/")({
  component: CRMPage,
});
