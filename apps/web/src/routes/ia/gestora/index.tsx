import { createFileRoute } from "@tanstack/react-router";
import { SofiaManagerDashboard } from "@/modules/ai/pages/SofiaManagerDashboard";

export const Route = createFileRoute("/ia/gestora/")({
  component: SofiaManagerDashboard,
});
