import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Calendar,
  HardDrive,
  Users,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  googleApiClient,
  GoogleIntegrationError,
  GoogleIntegrationStatusResponse,
  GoogleScopesResponse,
  GoogleAuditResponse,
  GOOGLE_STATUS_LABELS,
  toGoogleIntegrationError,
} from "@/integrations/google";

export function GoogleWorkspaceCentral() {
  const unavailableStatusLabel = "Integração indisponível";
  const [status, setStatus] = useState<GoogleIntegrationStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<GoogleIntegrationError | null>(null);
  const [scopes, setScopes] = useState<GoogleScopesResponse["scopes"]>([]);
  const [audit, setAudit] = useState<GoogleAuditResponse["events"]>([]);

  useEffect(() => {
    let active = true;
    googleApiClient
      .getStatus()
      .then(async (response) => {
        if (!active) return;
        setStatus(response);
        if (response.status === "conectado" || response.status === "sincronizado") {
          const [scopeResponse, auditResponse] = await Promise.all([
            googleApiClient.getScopes(),
            googleApiClient.getAudit(),
          ]);
          if (active) {
            setScopes(scopeResponse.scopes);
            setAudit(auditResponse.events);
          }
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(toGoogleIntegrationError(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const runConnectionAction = async (action: () => Promise<unknown>) => {
    setActionLoading(true);
    setError(null);
    try {
      await action();
      const next = await googleApiClient.getStatus();
      setStatus(next);
    } catch (cause) {
      setError(toGoogleIntegrationError(cause));
    } finally {
      setActionLoading(false);
    }
  };

  const currentStatus = status?.status ?? "indisponivel";
  const isConnected = currentStatus === "conectado" || currentStatus === "sincronizado";
  const integrationStatusLabel = loading
    ? "Verificando"
    : currentStatus === "indisponivel"
      ? "Indisponível"
      : isConnected
        ? "Conectado"
        : "Não confirmado";
  const integrations = [
    {
      id: "google_mail",
      name: "Gmail",
      description: "Sincronize seus e-mails e envie notificações diretamente da plataforma.",
      icon: <Mail className="h-6 w-6 text-red-500" />,
    },
    {
      id: "google_calendar",
      name: "Google Calendar",
      description: "Sincronize audiências e prazos processuais com seu calendário Google.",
      icon: <Calendar className="h-6 w-6 text-blue-500" />,
    },
    {
      id: "google_drive",
      name: "Google Drive",
      description: "Anexe documentos do Drive diretamente aos seus processos e contratos.",
      icon: <HardDrive className="h-6 w-6 text-green-600" />,
    },
    {
      id: "google_contacts",
      name: "Google Contacts",
      description: "Importe e sincronize seus contatos do Google com o CRM Jurídico.",
      icon: <Users className="h-6 w-6 text-yellow-600" />,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Conexão autorizada
          </p>
          <h2 className="font-serif text-2xl font-semibold tracking-tight flex items-center gap-3">
            <RefreshCw className="h-6 w-6 text-primary" />
            Estado da integração
          </h2>
          <p className="text-muted-foreground">
            Escopos, sincronização e auditoria somente quando devolvidos pelo backend.
          </p>
        </div>
        <span
          className="border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-amber-700"
          role="status"
          aria-live="polite"
        >
          {loading
            ? "Verificando integração"
            : currentStatus === "indisponivel"
              ? unavailableStatusLabel
              : GOOGLE_STATUS_LABELS[currentStatus]}
        </span>
        <span className="sr-only">
          Nenhum escopo OAuth está solicitado ou aprovado neste estado.
        </span>
      </div>

      <div className="space-y-3" role="status" aria-live="polite">
        {error ? (
          <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            {error.message}
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground">
          A empresa é determinada pela identidade autenticada no servidor. Nenhum token é exibido,
          armazenado no navegador ou aceito de formulário.
        </p>
        {status?.account_email ? (
          <p className="text-sm">Conta autorizada: {status.account_email}</p>
        ) : null}
        {status?.last_sync_at ? (
          <p className="text-xs text-muted-foreground">
            Última atualização: {new Date(status.last_sync_at).toLocaleString("pt-BR")}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={currentStatus === "indisponivel" || actionLoading || isConnected}
            onClick={() => void runConnectionAction(googleApiClient.connect)}
          >
            Conectar Google Workspace
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!isConnected || actionLoading}
            onClick={() => void runConnectionAction(googleApiClient.disconnect)}
          >
            Desconectar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!isConnected || actionLoading}
            onClick={() => {
              if (window.confirm("Revogar o acesso Google desta empresa?")) {
                void runConnectionAction(googleApiClient.revoke);
              }
            }}
          >
            Revogar acesso
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Escopos autorizados</CardTitle>
            <CardDescription>Somente escopos devolvidos pelo backend autenticado.</CardDescription>
          </CardHeader>
          <CardContent>
            {scopes.length ? (
              <ul className="space-y-2 text-sm">
                {scopes.map((scope) => (
                  <li key={scope.name} className="flex justify-between gap-4">
                    <span>{scope.description}</span>
                    <span className={scope.granted ? "text-emerald-700" : "text-amber-700"}>
                      {scope.granted ? "Concedido" : "Ausente"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhum escopo foi confirmado.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Auditoria da integração</CardTitle>
            <CardDescription>Histórico somente leitura devolvido pelo servidor.</CardDescription>
          </CardHeader>
          <CardContent>
            {audit.length ? (
              <ul className="space-y-2 text-sm">
                {audit.slice(0, 5).map((event) => (
                  <li key={event.id}>
                    <span className="font-medium">{event.action}</span> — {event.detail}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhum evento de auditoria confirmado.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <Card
            key={integration.id}
            className="group overflow-hidden rounded-md shadow-none transition-colors hover:border-primary/50"
          >
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="rounded-md border bg-muted/40 p-3 transition-colors group-hover:bg-primary/5">
                {integration.icon}
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg font-bold">{integration.name}</CardTitle>
                <CardDescription className="text-xs line-clamp-1">{integration.id}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{integration.description}</p>

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                  Permissões OAuth
                </p>
                <div className="flex flex-wrap gap-1">
                  <span className="text-xs text-muted-foreground">
                    Disponíveis somente após contrato OAuth autorizado.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
                  {isConnected ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                  {integrationStatusLabel}
                </div>
                <Button
                  size="sm"
                  className="h-8 rounded-md px-4"
                  disabled={currentStatus === "indisponivel" || actionLoading || isConnected}
                  onClick={() => void runConnectionAction(googleApiClient.connect)}
                  aria-label={`${isConnected ? "Google Workspace já conectado" : `Conectar ${integration.name}`}`}
                >
                  <ExternalLink size={14} />
                  {actionLoading
                    ? "Conectando…"
                    : currentStatus === "indisponivel"
                      ? "Conectar — indisponível"
                      : isConnected
                        ? "Conectado"
                        : "Conectar"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-md border-primary/20 bg-primary/5 shadow-none">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Políticas de Segurança e Auditoria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-xs space-y-2 text-muted-foreground">
            <li>• A interface não confirma, armazena ou simula tokens do Google.</li>
            <li>• A conexão só poderá ser exibida após resposta do backend OAuth autorizado.</li>
            <li>• Revogação e auditoria dependerão do conector habilitado no backend.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
