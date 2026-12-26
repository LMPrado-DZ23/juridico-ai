import { Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { extrairPapelEmpresa, podeExibirAdminChaveIa } from "./contract";
import { KEY_BACKEND_HOMOLOGADO } from "../ai/tenant-key/config";

export function AdminAiKeyPanel() {
  const { isAuthenticated, loading, hasProfileError, profile, user } = useAuth();
  if (
    !podeExibirAdminChaveIa({
      isAuthenticated,
      loading,
      hasProfileError,
      roleName: extrairPapelEmpresa(profile),
      userId: user?.id,
      companyId: profile?.company_id,
    })
  ) {
    return null;
  }
  return (
    <section
      aria-labelledby="chave-ia-titulo"
      className="space-y-4 rounded-md border border-border p-4"
    >
      <h2 id="chave-ia-titulo" className="text-lg font-semibold">
        Chave de IA da empresa
      </h2>
      <Alert role="status">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Operações bloqueadas</AlertTitle>
        <AlertDescription>
          {KEY_BACKEND_HOMOLOGADO
            ? "A integração de operações ainda precisa ser habilitada."
            : "Aguardando homologação do backend. Nenhuma chave é solicitada ou armazenada neste navegador."}
        </AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">
        Cada operação exige nova autenticação multifator e consentimento para a conta de API. Após
        homologação, a resposta poderá exibir somente os últimos quatro caracteres.
      </p>
      <a
        href="/configuracoes/chaves-ia"
        className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
      >
        Consultar gerenciamento de chaves
      </a>
    </section>
  );
}
