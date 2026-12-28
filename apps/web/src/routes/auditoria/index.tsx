import { createFileRoute } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { AuditPage } from "@/modules/audit/pages/AuditPage";

export const Route = createFileRoute("/auditoria/")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AuditRoute,
});

function AuditRoute() {
  return (
    <PermissionGate
      permission="settings.view"
      requireAuthenticated
      loadingFallback={<p role="status">Validando acesso à auditoria…</p>}
      fallback={<p role="alert">Não foi possível confirmar acesso à auditoria.</p>}
    >
      <AuditPage />
    </PermissionGate>
  );
}
