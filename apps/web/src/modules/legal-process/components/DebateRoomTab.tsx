import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, LockKeyhole, ShieldCheck, UsersRound, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";

const ROLES = [
  {
    name: "Defesa",
    description: "Formula uma linha argumentativa a partir das fontes autorizadas.",
  },
  {
    name: "Crítico",
    description: "Procura fragilidades, premissas e contra-argumentos verificáveis.",
  },
  {
    name: "Avaliador",
    description: "Compara os argumentos e explicita critérios de decisão.",
  },
  {
    name: "Auditor",
    description: "Confere atribuição, referências e divergências antes da revisão humana.",
  },
] as const;

/**
 * A sala permanece como preparação visual até que o contrato FastAPI tenant-scoped
 * de debates seja publicado e homologado. Nenhuma chamada, seleção ou custo é
 * apresentado como operacional enquanto o backend não existir neste ambiente.
 */
export function DebateRoomTab({ processId }: { processId: string }) {
  void processId;
  const online = useOnlineStatus();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="rounded-md border border-primary/15 bg-primary/5 p-2 text-primary">
              <UsersRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Sala de debate multi-IA</CardTitle>
              <CardDescription>
                Uma estrutura de análise com Defesa, Crítico, Avaliador e Auditor — sempre sob
                revisão humana.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {!online && (
            <Alert variant="destructive" role="status" aria-live="assertive">
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Debate indisponível offline</AlertTitle>
              <AlertDescription>
                Nenhuma sessão, rodada ou custo será consultado ou iniciado até a conexão voltar.
              </AlertDescription>
            </Alert>
          )}
          <Alert>
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Debate planejado, ainda não homologado</AlertTitle>
            <AlertDescription>
              O motor tenant-scoped, os provedores autorizados, os limites de custo e a trilha de
              auditoria ainda não estão disponíveis neste ambiente. Nenhuma rodada foi executada,
              nenhum token foi consumido e nenhuma resposta foi simulada.
            </AlertDescription>
          </Alert>

          <div className="grid gap-3 sm:grid-cols-2" aria-label="Papéis planejados do debate">
            {ROLES.map((role) => (
              <div key={role.name} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h3 className="font-medium">{role.name}</h3>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{role.description}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-dashed bg-muted/20 p-4">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" aria-hidden="true" />
              <p className="text-sm font-medium">O que falta para abrir a sala</p>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Contrato FastAPI tenant-scoped para criar, consultar e controlar sessões.</li>
              <li>Catálogo de provedores e modelos autorizado pelo servidor.</li>
              <li>Fontes versionadas, limites de custo e aprovação humana auditável.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
