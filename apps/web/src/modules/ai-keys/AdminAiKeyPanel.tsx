import { Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AI_KEY_BACKEND_HOMOLOGADO, extrairPapelEmpresa, podeExibirAdminChaveIa } from "./contract";

export function AdminAiKeyPanel() {
  const { isAuthenticated, loading, hasProfileError, profile } = useAuth();
  if (
    !podeExibirAdminChaveIa({
      isAuthenticated,
      loading,
      hasProfileError,
      roleName: extrairPapelEmpresa(profile),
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
          {AI_KEY_BACKEND_HOMOLOGADO
            ? "A integração de operações ainda precisa ser habilitada."
            : "Aguardando homologação do backend. Nenhuma chave é solicitada ou armazenada neste navegador."}
        </AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">
        Cada operação exige nova autenticação multifator e consentimento para a conta de API. Após
        homologação, a resposta poderá exibir somente os últimos quatro caracteres.
      </p>
      <div className="flex flex-wrap gap-2">
        {["Cadastrar", "Substituir", "Testar", "Revogar"].map((acao) => (
          <Button key={acao} type="button" variant="outline" disabled>
            {acao}
          </Button>
        ))}
      </div>
    </section>
  );
}
