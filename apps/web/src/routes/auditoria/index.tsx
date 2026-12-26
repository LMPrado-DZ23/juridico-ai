import { createFileRoute } from "@tanstack/react-router";
import { AuditPage } from "@/modules/audit/pages/AuditPage";

export const Route = createFileRoute("/auditoria/")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AuditPage,
});
