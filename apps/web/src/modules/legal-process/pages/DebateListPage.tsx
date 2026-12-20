import { MessageSquare, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useProcesses } from "../hooks/use-process";
import { useAuth } from "@/hooks/use-auth";

/**
 * Lista de processos autorizados para abrir a sala de debate.
 * Nenhum debate é executado aqui: a execução fica na ficha do processo,
 * que tenta o serviço de debate e mostra indisponibilidade quando ele não responde.
 */
export function DebateListPage() {
  const { data: processes, isLoading, isError } = useProcesses();
  const { permissions, isAdmin, loading } = useAuth();

  const semPermissao = !loading && !isAdmin && !permissions.includes("process.view");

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
          tenta o serviço de debate e exibe indisponibilidade quando ele não responde.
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
