import { useParams } from "@tanstack/react-router";
import { useClient, useClientTimeline } from "../hooks/use-crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Gavel,
  History,
  ChevronLeft,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type ClientAddress = {
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
};

export function ClientDetailsPage() {
  const { clientId } = useParams({ from: "/crm/$clientId" });
  const { data: client, isLoading } = useClient(clientId);
  const { data: timeline } = useClientTimeline(clientId);

  if (isLoading)
    return (
      <div className="p-8 italic text-muted-foreground text-center">Carregando detalhes...</div>
    );
  if (!client) return <div className="p-8 text-center">Cliente não encontrado.</div>;

  const address: ClientAddress | null =
    client.address && typeof client.address === "object" && !Array.isArray(client.address)
      ? client.address
      : null;
  const fullAddress = address
    ? `${address.street}, ${address.number} ${address.complement ? "- " + address.complement : ""}, ${address.neighborhood}, ${address.city} - ${address.state}`
    : "Não cadastrado";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/crm">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
            <Badge
              className={
                client.status === "active"
                  ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                  : ""
              }
            >
              {client.status === "active" ? "Ativo" : client.status}
            </Badge>
          </div>
          <p className="text-muted-foreground">{client.category || "Sem categoria"}</p>
        </div>
        <Button>Editar Cliente</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Informações Detalhadas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold border-b pb-1">Contatos</h4>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{client.email || "N/A"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{client.phone || "N/A"} (Fixo)</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageSquare className="h-4 w-4 text-green-500" />
                <span className="text-sm">{client.phone_whatsapp || "N/A"} (WhatsApp)</span>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-semibold border-b pb-1">Documentação</h4>
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {client.legal_entity?.type === "individual"
                    ? `CPF: ${client.legal_entity.cpf}`
                    : `CNPJ: ${client.legal_entity?.cnpj}`}
                </span>
              </div>
              {client.legal_entity?.type === "individual" ? (
                <>
                  <div className="text-sm">
                    <p className="text-xs text-muted-foreground">RG</p>
                    <p>{client.legal_entity.rg || "N/A"}</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs text-muted-foreground">Estado Civil</p>
                    <p>{client.legal_entity.marital_status || "N/A"}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm">
                    <p className="text-xs text-muted-foreground">Razão Social</p>
                    <p>{client.legal_entity?.legal_name || "N/A"}</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-xs text-muted-foreground">Responsável</p>
                    <p>{client.legal_entity?.responsible_name || "N/A"}</p>
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-semibold border-b pb-1">Endereço</h4>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span className="text-sm">{fullAddress}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Tabs defaultValue="timeline">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-6">
              <TabsTrigger
                value="timeline"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2"
              >
                <History className="h-4 w-4 mr-2" />
                Histórico
              </TabsTrigger>
              <TabsTrigger
                value="processes"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2"
              >
                <Gavel className="h-4 w-4 mr-2" />
                Processos (0)
              </TabsTrigger>
              <TabsTrigger
                value="contracts"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-2"
              >
                <FileText className="h-4 w-4 mr-2" />
                Contratos (0)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="pt-6 space-y-4">
              {timeline?.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
                  Nenhuma atividade registrada ainda.
                </div>
              ) : (
                <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-slate-200">
                  {timeline?.map((event) => (
                    <div key={event.id} className="relative flex items-start gap-6 pl-2">
                      <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 border border-primary/20 z-10 bg-background">
                        <Calendar className="h-3 w-3 text-primary" />
                      </div>
                      <div className="flex-1 rounded-lg border bg-card p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm font-semibold">{event.title}</h4>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(event.occurred_at), "d 'de' MMMM, HH:mm", {
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{event.description}</p>
                        {event.user && (
                          <div className="mt-2 text-[10px] text-muted-foreground italic">
                            Registrado por: {event.user.full_name}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="processes" className="pt-6">
              <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground italic">
                Nenhum processo vinculado.
              </div>
            </TabsContent>

            <TabsContent value="contracts" className="pt-6">
              <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground italic">
                Nenhum contrato vinculado.
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
