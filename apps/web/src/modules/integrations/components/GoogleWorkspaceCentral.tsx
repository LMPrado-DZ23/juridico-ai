import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

export function GoogleWorkspaceCentral() {
  const integrations = [
    {
      id: "google_mail",
      name: "Gmail",
      description: "Sincronize seus e-mails e envie notificações diretamente da plataforma.",
      icon: <Mail className="h-6 w-6 text-red-500" />,
      scopes: [
        "https://www.googleapis.com/auth/gmail.modify",
        "https://www.googleapis.com/auth/gmail.send",
      ],
    },
    {
      id: "google_calendar",
      name: "Google Calendar",
      description: "Sincronize audiências e prazos processuais com seu calendário Google.",
      icon: <Calendar className="h-6 w-6 text-blue-500" />,
      scopes: ["https://www.googleapis.com/auth/calendar.events"],
    },
    {
      id: "google_drive",
      name: "Google Drive",
      description: "Anexe documentos do Drive diretamente aos seus processos e contratos.",
      icon: <HardDrive className="h-6 w-6 text-green-600" />,
      scopes: [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/drive.readonly",
      ],
    },
    {
      id: "google_contacts",
      name: "Google Contacts",
      description: "Importe e sincronize seus contatos do Google com o CRM Jurídico.",
      icon: <Users className="h-6 w-6 text-yellow-600" />,
      scopes: ["https://www.googleapis.com/auth/contacts.readonly"],
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <RefreshCw className="h-8 w-8 text-primary" />
            Integração Google Workspace
          </h1>
          <p className="text-muted-foreground italic">
            Conecte sua produtividade jurídica ao ecossistema Google.
          </p>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] uppercase font-bold bg-amber-50 text-amber-700 border-amber-200"
        >
          Integração indisponível
        </Badge>
      </div>

      <Card className="border-amber-200 bg-amber-50/50">
        <CardContent className="flex items-start gap-3 pt-6 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            O conector OAuth do Google ainda não está ligado ao backend autorizado deste ambiente.
            Nenhuma conexão, permissão ou token é simulado pela interface.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <Card
            key={integration.id}
            className="group hover:border-primary/50 transition-all overflow-hidden"
          >
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="p-3 rounded-2xl bg-muted/50 group-hover:bg-primary/5 transition-colors">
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
                  Escopos Solicitados
                </p>
                <div className="flex flex-wrap gap-1">
                  {integration.scopes.map((scope, i) => (
                    <Badge key={i} variant="secondary" className="text-[9px] font-medium py-0 px-2">
                      {scope.split("/").pop()}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
                  <AlertCircle size={12} /> Desconectado
                </div>
                <Button
                  size="sm"
                  className="rounded-full h-8 px-4 flex items-center gap-2"
                  disabled
                  aria-label={`Conectar ${integration.name} indisponível`}
                >
                  <ExternalLink size={14} />
                  Conectar — indisponível
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Políticas de Segurança e Auditoria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-xs space-y-2 text-muted-foreground">
            <li>
              • Os tokens de acesso são criptografados e persistidos com renovação automática.
            </li>
            <li>
              • O sistema registra todas as ações realizadas via API (leitura/escrita) para
              auditoria interna.
            </li>
            <li>
              • Você pode revogar as permissões a qualquer momento nas configurações do seu Google
              Workspace.
            </li>
            <li>
              • Nenhuma informação é compartilhada com terceiros fora do ecossistema Google
              autorizado.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
