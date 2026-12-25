import { createFileRoute } from "@tanstack/react-router";
import { BiDashboardPage } from "@/modules/bi/pages/BiDashboardPage";

export const Route = createFileRoute("/bi/")({
  component: BiDashboardPage,
});
