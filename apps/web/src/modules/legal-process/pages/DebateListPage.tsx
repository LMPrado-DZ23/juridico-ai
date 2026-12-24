import { MessageSquare, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useProcesses } from "../hooks/use-process";
import { useAuth } from "@/hooks/use-auth";

/**
 * Lista de processos autorizados para abrir a sala de debate.
 * A ficha mostra o estado bloqueado enquanto o contrato do motor não for homologado.
 */
export function DebateListPage() {
  const { permissions, isAdmin, loading } = useAuth();

  const semPermissao = !loading && !isAdmin && !permissions.includes("process.view");
  const { data: processes, isLoading, isError } = useProcesses({}, !loading && !semPermissao);

  if (loading) {
    return <p role="status">Verificando permissão de acesso…</p>;
  }

  if (semPermissao) {
    return (
      <Alert>
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Sem permissão</AlertTitle>
        <AlertDescription>
          Você não tem permissão para ver processos desta empresa. Solicite ao administrador da
          empresa.
        </AlertDescription>
      </Alert>
    );
  }

  const lista = processes ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Operação / debate
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Sala de debate</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          O debate é aberto dentro da ficha do processo. Papéis: Defesa, Crítico, Avaliador e
          Auditor — sem Juiz.
        </p>
      </div>

      <Alert>
        <MessageSquare className="h-4 w-4" />
        <AlertTitle>Motor de debate não verificado</AlertTitle>
        <AlertDescription>
          Esta tela não executa debate, não simula rodadas e não consome tokens. A ficha do processo
          mantém a sala bloqueada enquanto o contrato do motor não estiver homologado.
        </AlertDescription>
      </Alert>

      {isLoading && (
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          Carregando processos autorizados…
        </p>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Erro ao listar processos</AlertTitle>
          <AlertDescription>
            Não foi possível consultar os processos autorizados desta empresa. Nenhum processo foi
            exibido.
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !isError && lista.length === 0 && (
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle>Nenhum processo</CardTitle>
            <CardDescription>
              Não há processos autorizados nesta empresa para abrir um debate.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {!isLoading && !isError && lista.length > 0 && (
        <div className="grid gap-3">
          {lista.map((process) => (
            <Card key={process.id} className="border-border shadow-none">
              <CardContent className="flex items-center justify-between gap-3 py-4">
                <p className="min-w-0 truncate font-medium">{process.title}</p>
                <a
                  href={`/processos/${process.id}?aba=debate`}
                  className="shrink-0 text-sm font-medium text-primary hover:underline"
                >
                  Abrir debate na ficha
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
