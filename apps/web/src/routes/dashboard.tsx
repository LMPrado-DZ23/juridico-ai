import { createFileRoute } from "@tanstack/react-router";
import { SofiaCommandCenter } from "@/modules/core/components/SofiaCommandCenter";

export const Route = createFileRoute("/dashboard")({
  component: SofiaCommandCenter,
});
