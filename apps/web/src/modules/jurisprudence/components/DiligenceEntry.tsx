import { PermissionGate } from "@/components/auth/PermissionGate";
import { useAuth } from "@/hooks/use-auth";
import { DiligenceWorkspace } from "./DiligenceWorkspace";

export function DiligenceEntry() {
  const { user, profile } = useAuth();
  if (!user || !profile?.company_id || profile.id !== user.id) {
    return <p role="alert">Valide sua sessão e empresa para consultar fontes.</p>;
  }
  return (
    <PermissionGate
      permission="jurisprudence.view"
      requireAuthenticated
      fallback={<p role="alert">Acesso à pesquisa não autorizado.</p>}
    >
      <DiligenceWorkspace
        key={user.id + ":" + profile.company_id}
        userId={user.id}
        companyId={profile.company_id}
      />
    </PermissionGate>
  );
}
