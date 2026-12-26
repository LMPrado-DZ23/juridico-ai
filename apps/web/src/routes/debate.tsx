import { createFileRoute } from "@tanstack/react-router";
import { DebateListPage } from "@/modules/legal-process/pages/DebateListPage";

export const Route = createFileRoute("/debate")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: DebateListPage,
});
