import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback, useMemo } from "react";
import { useChatRooms } from "@/hooks/use-chat";
import { ChatWindow } from "@/modules/ai/components/ChatWindow";
import { SofiaEnterpriseCentral } from "@/modules/ai/components/SofiaEnterpriseCentral";
import SofiaPage from "@/modules/ai/pages/SofiaPage";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, MessageSquare, Users, Gavel, Bot, Brain, ChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface ChatRoomSummary {
  id: string;
  title: string | null;
  type: string;
  updated_at: string;
  client?: { name: string | null } | null;
  process?: { process_number: string | null } | null;
  last_message?: Array<{ content: string | null }>;
}

export const Route = createFileRoute("/ia/")({
  onEnter: () => {
    console.log("IA_LOADED");
    console.log("[Route /ia] APP_READY: Communication Center accessed");
  },
  component: CommunicationCenter,
});

function CommunicationCenter() {
  const [activeRoom, setActiveRoom] = useState<ChatRoomSummary | null>(null);
  const isMobile = useIsMobile();
  const { data: rooms, isLoading } = useChatRooms();
  const [search, setSearch] = useState("");

  const filteredRooms = useMemo(
    () =>
      rooms?.filter(
        (r) =>
          r.title?.toLowerCase().includes(search.toLowerCase()) ||
          r.type.toLowerCase().includes(search.toLowerCase()),
      ),
    [rooms, search],
  );

  const getRoomIcon = useCallback((type: string) => {
    switch (type) {
      case "internal":
        return <Users className="h-4 w-4" />;
      case "client":
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  }, []);

  // Fechar conversa ativa ao mudar de aba se for mobile
  const handleTabChange = () => {
    if (isMobile) setActiveRoom(null);
  };

  return (
    <div className="space-y-7">
      <Tabs defaultValue="chat-sofia" className="w-full" onValueChange={handleTabChange}>
        <TabsList
          className={cn(
            "mb-8 h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0",
            isMobile ? "grid-cols-1 h-auto" : "grid-cols-3 max-w-[600px]",
          )}
        >
          <TabsTrigger
            value="sofia"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Bot size={16} /> Sofia Enterprise
          </TabsTrigger>
          <TabsTrigger
            value="chat-sofia"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Brain size={16} /> Sofia Chat
          </TabsTrigger>
          <TabsTrigger
            value="chat"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <MessageSquare size={16} /> Central de Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sofia" className="mt-0">
          <SofiaEnterpriseCentral />
        </TabsContent>

        <TabsContent value="chat-sofia" className="mt-0">
          <SofiaPage />
        </TabsContent>

        <TabsContent value="chat" className="mt-0">
          <div className={cn("flex gap-6", isMobile ? "flex-col" : "h-[calc(100vh-18rem)]")}>
            {/* Sidebar de Conversas */}
            {(!isMobile || !activeRoom) && (
              <div className={cn("flex flex-col gap-4", isMobile ? "w-full" : "w-80")}>
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold tracking-tight">Chat</h1>
                  <Button size="icon" variant="ghost" className="rounded-md">
                    <Plus size={20} />
                  </Button>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar conversas..."
                    className="rounded-md bg-card pl-10 shadow-none"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div
                  className={cn(
                    "flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar",
                    isMobile ? "max-h-[60vh]" : "",
                  )}
                >
                  {isLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="p-4 rounded-xl border bg-card">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
                            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                          </div>
                          <div className="h-3 w-full bg-muted animate-pulse rounded" />
                        </div>
                      ))}
                    </div>
                  ) : filteredRooms?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Nenhuma conversa encontrada.
                    </div>
                  ) : (
                    filteredRooms?.map((room) => (
                      <div
                        key={room.id}
                        onClick={() => setActiveRoom(room)}
                        className={cn(
                          "cursor-pointer rounded-md border p-4 transition-colors hover:border-primary/40",
                          activeRoom?.id === room.id
                            ? "bg-primary/5 border-primary ring-1 ring-primary/20"
                            : "bg-card hover:bg-muted/50",
                        )}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="rounded-md bg-muted p-1.5">
                              {getRoomIcon(room.type)}
                            </div>
                            <span className="font-bold text-sm truncate max-w-[120px]">
                              {room.title || room.client?.name || "Conversa"}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {room.updated_at ? new Date(room.updated_at).toLocaleDateString() : ""}
                          </span>
                        </div>
                        {room.process && (
                          <div className="flex items-center gap-1 text-[10px] text-primary font-medium mb-2">
                            <Gavel size={10} /> {room.process.process_number}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground line-clamp-1 italic">
                          {room.last_message?.[0]?.content || "Nenhuma mensagem..."}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Janela de Chat */}
            {(!isMobile || activeRoom) && (
              <div className="flex-1 flex flex-col h-full min-h-[500px]">
                {isMobile && activeRoom && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="self-start mb-4 gap-2"
                    onClick={() => setActiveRoom(null)}
                  >
                    <ChevronLeft size={16} /> Voltar para lista
                  </Button>
                )}
                {activeRoom ? (
                  <ChatWindow
                    roomId={activeRoom.id}
                    roomTitle={activeRoom.title || activeRoom.client?.name || "Conversa"}
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center border border-dashed bg-muted/10 text-center">
                    <MessageSquare className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-lg font-bold text-muted-foreground">
                      Central de Comunicação
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      Selecione uma conversa ao lado para visualizar as mensagens ou iniciar um novo
                      chat.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
