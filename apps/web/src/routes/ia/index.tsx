import { createFileRoute } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { Bot, Brain, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/ia/")({
  component: IARoute,
});

function UnavailablePanel({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Bot;
  title: string;
  description: string;
}) {
  return (
    <Card className="rounded-md border-border bg-card shadow-none">
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center gap-2 text-xl font-serif font-normal">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-6">
        <p className="font-medium text-foreground">Serviço indisponível neste ambiente</p>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        <p className="text-xs leading-5 text-muted-foreground">
          Nenhuma conversa, mensagem, custo, memória, recomendação ou chamada de modelo foi iniciada
          pela interface.
        </p>
      </CardContent>
    </Card>
  );
}

function CommunicationCenter() {
  const online = useOnlineStatus();
  return (
    <div className="space-y-7">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">IA jurídica</p>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">
          Central de comunicação
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          A superfície visual está preparada para a Sofia e para a comunicação do escritório. A
          operação será liberada somente após a homologação do contrato FastAPI tenant-scoped, das
          fontes verificáveis e das permissões da sessão.
        </p>
      </header>

      {!online && (
        <p role="status" className="text-sm text-muted-foreground">
          Sem conexão. Recursos de IA estão pausados.
        </p>
      )}
      <Tabs defaultValue="sofia" className="w-full">
        <TabsList className="mb-8 h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="sofia"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Bot size={16} aria-hidden="true" /> Sofia Enterprise
          </TabsTrigger>
          <TabsTrigger
            value="sofia-chat"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Brain size={16} aria-hidden="true" /> Sofia Chat
          </TabsTrigger>
          <TabsTrigger
            value="chat"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <MessageSquare size={16} aria-hidden="true" /> Central de Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sofia" className="mt-0">
          <UnavailablePanel
            icon={Bot}
            title="Sofia Enterprise"
            description="A central de agentes, contexto e análises depende de um contrato FastAPI tenant-scoped e de autorização confirmada pelo servidor."
          />
        </TabsContent>
        <TabsContent value="sofia-chat" className="mt-0">
          <UnavailablePanel
            icon={Brain}
            title="Sofia Chat"
            description="O chat será habilitado quando o gateway autorizado de IA, a pseudonimização, os limites de custo e a auditoria estiverem homologados."
          />
        </TabsContent>
        <TabsContent value="chat" className="mt-0">
          <UnavailablePanel
            icon={MessageSquare}
            title="Central de Chat"
            description="A comunicação entre escritório e clientes depende do contrato operacional de mensagens e da autorização tenant-scoped do backend."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IARoute() {
  return (
    <PermissionGate
      permission="ai.view"
      requireAuthenticated
      loadingFallback={<p role="status">Validando acesso à IA…</p>}
      fallback={<p role="alert">Não foi possível confirmar acesso à central de IA.</p>}
    >
      <CommunicationCenter />
    </PermissionGate>
  );
}
