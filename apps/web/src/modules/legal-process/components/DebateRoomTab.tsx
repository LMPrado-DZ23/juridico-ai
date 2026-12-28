import { useId, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Bot,
  CircleDashed,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
  WifiOff,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import {
  createDebateWorkspaceConnection,
  DebateWorkspaceSnapshotSchema,
  type DebateWorkspaceConnection,
} from "../contracts/debate-workspace";
import { DebateWorkspace } from "./DebateWorkspace";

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

const ROOM_STATUS = [
  {
    label: "Disponibilidade",
    value: "Indisponível — contrato do motor não homologado",
    icon: CircleDashed,
  },
  {
    label: "Autorização",
    value: "Não verificada — decisão exclusiva do servidor",
    icon: LockKeyhole,
  },
  {
    label: "Completude dos autos",
    value: "Não verificada — abertura da sala permanece bloqueada",
    icon: AlertTriangle,
  },
  {
    label: "Execução",
    value: "Não iniciada — nenhuma rodada ou custo foi criado",
    icon: CircleDashed,
  },
] as const;

/**
 * A sala permanece como preparação visual até que o contrato FastAPI tenant-scoped
 * de debates seja publicado e homologado. Nenhuma chamada, seleção ou custo é
 * apresentado como operacional enquanto o backend não existir neste ambiente.
 */
function DebateRoomContent({
  processId,
  connection,
}: {
  processId: string;
  connection?: DebateWorkspaceConnection;
}) {
  const online = useOnlineStatus();
  const validated = connection
    ? DebateWorkspaceSnapshotSchema.safeParse(connection.snapshot)
    : null;
  if (online && connection && validated?.success && validated.data.processId === processId) {
    return (
      <DebateWorkspace
        key={processId}
        connection={createDebateWorkspaceConnection(validated.data, connection.execute)}
      />
    );
  }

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
          {online && connection && (
            <Alert variant="destructive" role="status">
              <AlertTitle>Dados da sala indisponíveis</AlertTitle>
              <AlertDescription>
                Não foi possível validar a sala para este processo.
              </AlertDescription>
            </Alert>
          )}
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

          <section
            aria-labelledby="debate-status-title"
            className="rounded-lg border bg-muted/20 p-4"
          >
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 id="debate-status-title" className="text-sm font-medium">
                Estado da sala
              </h3>
            </div>
            <dl className="mt-3 divide-y rounded-md border bg-background">
              {ROOM_STATUS.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="grid gap-1 px-3 py-2.5 sm:grid-cols-[minmax(9rem,0.4fr)_1fr] sm:items-center"
                >
                  <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="text-sm text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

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

export function DebateRoomTab(props: {
  processId: string;
  connection?: DebateWorkspaceConnection;
}) {
  const [mode, setMode] = useState<"debate" | "simulacao">("debate");
  const panelId = useId();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Modo da sala">
        <button
          type="button"
          className="rounded border px-3 py-2 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-pressed={mode === "debate"}
          aria-controls={`${panelId}-debate`}
          onClick={() => setMode("debate")}
        >
          Debate
        </button>
        <button
          type="button"
          className="rounded border px-3 py-2 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-pressed={mode === "simulacao"}
          aria-controls={`${panelId}-simulacao`}
          onClick={() => setMode("simulacao")}
        >
          Simulação do processo — indisponível
        </button>
      </div>
      <div id={`${panelId}-debate`} hidden={mode !== "debate"}>
        <DebateRoomContent {...props} />
      </div>
      <div id={`${panelId}-simulacao`} hidden={mode !== "simulacao"}>
        <Card>
          <CardHeader>
            <CardTitle>Simulação do processo</CardTitle>
            <CardDescription>Funcionalidade planejada para revisão humana.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Alert>
              <AlertTitle>Simulação indisponível</AlertTitle>
              <AlertDescription>
                A execução exige autos completos, provedores distintos, limites autorizados e um
                contrato de simulação homologado. Nenhuma execução ou custo foi gerado.
              </AlertDescription>
            </Alert>
            <p className="text-sm text-muted-foreground">
              Quando disponível, a simulação organizará argumentos, lacunas de prova e alternativas
              com riscos. Não prevê sentença nem escolhe a estratégia do advogado.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
