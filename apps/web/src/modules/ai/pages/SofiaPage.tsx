import { useEffect, useState } from "react";
import {
  Bot,
  Send,
  Plus,
  Search,
  FolderPlus,
  Star,
  Pin,
  MoreVertical,
  History as HistoryIcon,
  Layers,
  FileText,
  Gavel,
  Users,
  Wallet,
  Brain,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Scale,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  useAIConversations,
  useAIMessages,
  useCreateConversation,
  useSendMessage,
  useAIFolders,
  useContextualMemories,
  useSaveMemory,
} from "../hooks/useAI";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useOnlineStatus } from "@/hooks/use-online-status";
import type { Json } from "@/integrations/supabase/types";

type SofiaChatResponse = {
  content?: unknown;
  metadata?: Json;
};

type SofiaMetadata = { confidence?: Json; [key: string]: Json | undefined };

export default function SofiaPage() {
  const { profile } = useAuth();
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [selectedProcessId, setSelectedProcessId] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const online = useOnlineStatus();

  const { data: conversations, isLoading: loadingConvs } = useAIConversations();
  const { data: messages } = useAIMessages(selectedConvId || undefined);
  const { data: _folders } = useAIFolders();
  const { data: memories } = useContextualMemories({});
  const { mutate: _saveMemory } = useSaveMemory();
  const navigate = useNavigate();

  const createConv = useCreateConversation();
  const sendMessage = useSendMessage();

  useEffect(() => {
    const firstConversation = conversations?.[0];
    if (!selectedConvId && firstConversation) {
      setSelectedConvId(firstConversation.id);
    }
  }, [conversations, selectedConvId]);

  const handleNewChat = () => {
    createConv.mutate(
      { title: "Nova conversa" },
      {
        onSuccess: (newConv) => {
          setSelectedConvId(newConv.id);
        },
      },
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!online) {
      toast.error("Sofia indisponível offline", {
        description: "Nenhuma consulta ou mensagem foi enviada sem conexão.",
      });
      return;
    }
    if (!input.trim()) {
      toast.error("Mensagem vazia", {
        description: "Por favor, digite uma pergunta para a Sofia.",
      });
      return;
    }
    if (!profile) return;

    const userMessage = input;
    let conversationId = selectedConvId;

    setInput("");

    if (!conversationId) {
      const newConversation = await createConv.mutateAsync({
        title: userMessage.slice(0, 60) || "Nova consulta",
      });
      conversationId = newConversation.id;
      setSelectedConvId(newConversation.id);
    }

    sendMessage.mutate({
      conversation_id: conversationId,
      content: userMessage,
      role: "user",
    });

    try {
      const { data, error } = await supabase.functions.invoke("sofia-rag-engine", {
        body: {
          query: userMessage,
          company_id: profile.company_id,
          process_id: selectedProcessId,
          agent_code: "sofia_legal",
        },
      });

      if (error) throw error;

      const response = data as SofiaChatResponse | null;
      if (typeof response?.content !== "string" || response.content.trim().length === 0) {
        throw new Error("A Sofia não retornou uma resposta verificável.");
      }

      const metadata: SofiaMetadata | undefined =
        response.metadata &&
        typeof response.metadata === "object" &&
        !Array.isArray(response.metadata)
          ? response.metadata
          : undefined;
      const confidence = metadata?.confidence;
      const confidenceScore =
        typeof confidence === "number" && Number.isFinite(confidence) ? confidence : undefined;

      sendMessage.mutate({
        conversation_id: conversationId,
        content: response.content,
        role: "assistant",
        confidence_score: confidenceScore,
        metadata,
      });
    } catch (err) {
      console.error("Sofia Error:", err);
      toast.error("Erro ao processar resposta da Sofia");
    }
  };

  const currentConv = conversations?.find((c) => c.id === selectedConvId);

  return (
    <div className={cn("flex gap-4", isMobile ? "flex-col" : "h-[calc(100vh-8rem)]")}>
      {/* Sidebar - Conversas */}
      {(!isMobile || !selectedConvId) && (
        <div className={cn("flex flex-col gap-4", isMobile ? "w-full" : "w-80")}>
          <div className="flex items-center justify-between">
            <h1 className="flex items-center gap-3 font-serif text-2xl font-semibold">
              <span className="flex h-9 w-9 items-center justify-center border border-primary/20 bg-primary/5">
                <Bot className="h-5 w-5 text-primary" />
              </span>
              Sofia
            </h1>
            <Button size="icon" variant="ghost" onClick={handleNewChat}>
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar conversas..." className="pl-10 h-9" />
          </div>

          <Card className="flex flex-1 flex-col overflow-hidden rounded-md shadow-none">
            <ScrollArea className={cn("flex-1", isMobile ? "max-h-[50vh]" : "")}>
              <div className="p-2 space-y-1">
                <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                  Memória Contextual
                  <Brain className="h-3 w-3 text-primary" />
                </div>
                <div className="px-3 pb-2">
                  <p className="text-[10px] text-muted-foreground italic">
                    {memories && memories.length > 0
                      ? `Sofia tem ${memories.length} memória(s) ativa(s) do seu escritório nesta sessão.`
                      : "Adicione documentos na Biblioteca Jurídica para ativar a memória da Sofia."}
                  </p>
                </div>

                <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                  Recentes
                  <FolderPlus className="h-3 w-3 cursor-pointer hover:text-primary" />
                </div>

                {loadingConvs
                  ? Array(5)
                      .fill(0)
                      .map((_, i) => (
                        <div key={i} className="h-10 bg-muted/50 rounded-md animate-pulse mx-2" />
                      ))
                  : conversations?.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => setSelectedConvId(conv.id)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-colors group",
                          selectedConvId === conv.id
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-muted",
                        )}
                      >
                        <HistoryIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{conv.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {format(new Date(conv.updated_at), "dd MMM, HH:mm", { locale: ptBR })}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100"
                            >
                              <MoreVertical className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="gap-2">
                              <Pin className="h-4 w-4" /> Fixar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2">
                              <Star className="h-4 w-4" /> Favoritar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}
              </div>
            </ScrollArea>
          </Card>
        </div>
      )}

      {/* Main Chat Area */}
      {(!isMobile || selectedConvId) && (
        <Card className="flex min-h-[500px] flex-1 flex-col overflow-hidden rounded-md shadow-none">
          {selectedConvId ? (
            <>
              <div className="p-4 border-b flex items-center justify-between bg-card">
                <div className="flex items-center gap-3">
                  {isMobile && (
                    <Button variant="ghost" size="icon" onClick={() => setSelectedConvId(null)}>
                      <ChevronLeft size={20} />
                    </Button>
                  )}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-primary/20 bg-primary/5">
                    <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{currentConv?.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      Assistência jurídica · verifique respostas e fontes
                    </p>
                  </div>
                </div>

                {!isMobile && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="gap-1 px-2 py-1 font-normal text-xs">
                      <Layers className="h-3 w-3" />
                      Contexto Ativo
                    </Badge>
                  </div>
                )}
              </div>

              <ScrollArea className="flex-1 p-4 md:p-6">
                <div className="max-w-3xl mx-auto space-y-6">
                  {messages?.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex gap-4",
                        msg.role === "assistant" ? "" : "flex-row-reverse",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center border",
                          msg.role === "assistant" ? "bg-primary/10 text-primary" : "bg-muted",
                        )}
                      >
                        {msg.role === "assistant" ? (
                          <Bot className="h-4 w-4" />
                        ) : (
                          <Users className="h-4 w-4" />
                        )}
                      </div>
                      <div
                        className={cn(
                          "flex flex-col gap-2 max-w-[85%] md:max-w-[80%]",
                          msg.role === "user" ? "items-end" : "",
                        )}
                      >
                        <div
                          className={cn(
                            "rounded-md border p-3 text-sm leading-relaxed md:p-4",
                            msg.role === "assistant"
                              ? "bg-card"
                              : "bg-primary text-primary-foreground",
                          )}
                        >
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {format(new Date(msg.created_at), "HH:mm", { locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="p-4 border-t bg-card">
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {[
                      { icon: Users, label: "Clientes" },
                      { icon: Gavel, label: "Processos" },
                      { icon: FileText, label: "Documentos" },
                      { icon: Wallet, label: "Financeiro" },
                    ].map((ctx) => (
                      <Button
                        key={ctx.label}
                        variant={
                          selectedProcessId && ctx.label === "Processos" ? "default" : "outline"
                        }
                        size="sm"
                        className="h-7 shrink-0 gap-1 rounded-md text-[10px]"
                        onClick={() => {
                          if (ctx.label === "Processos") {
                            const pId = prompt("ID do Processo para vincular:");
                            if (pId) setSelectedProcessId(pId);
                          } else {
                            toast.info(`Vinculação de ${ctx.label} em breve`);
                          }
                        }}
                      >
                        <ctx.icon className="h-3 w-3" />
                        {selectedProcessId && ctx.label === "Processos"
                          ? "Processo Vinculado"
                          : `Vincular ${ctx.label}`}
                      </Button>
                    ))}
                  </div>

                  <form onSubmit={handleSend} className="relative">
                    <Input
                      placeholder="Pergunte à Sofia..."
                      className="rounded-md py-5 pr-12 shadow-none focus-visible:ring-primary"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      className="absolute right-2 top-1.5 h-8 w-8 rounded-lg"
                      disabled={!online || !input.trim() || sendMessage.isPending}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                  <p className="text-[9px] text-center text-muted-foreground">
                    As respostas dependem do serviço autorizado. Verifique informações importantes.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center border-l border-border p-6 md:p-8">
              <div className="max-w-4xl w-full space-y-8 md:space-y-12">
                <div className="text-center space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                    Assistência / análise jurídica
                  </p>
                  <h2 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
                    Sofia
                  </h2>
                  <p className="mx-auto max-w-xl text-sm text-muted-foreground md:text-base">
                    Consulte o ambiente autorizado e mantenha a revisão humana sobre cada resposta.
                  </p>
                </div>

                <form onSubmit={handleSend} className="relative max-w-2xl mx-auto">
                  <Input
                    placeholder="Pergunte à Sofia..."
                    className="rounded-md bg-background py-6 pr-12 shadow-none focus-visible:ring-primary"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-2 top-2 h-9 w-9 rounded-md"
                    disabled={
                      !online || !input.trim() || createConv.isPending || sendMessage.isPending
                    }
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <Card
                    className="cursor-pointer rounded-md border-primary/20 p-4 shadow-none transition-colors hover:border-primary/40 md:p-6 group"
                    onClick={handleNewChat}
                  >
                    <Plus className="h-6 w-6 md:h-8 md:w-8 text-primary mb-3 md:mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="font-bold text-base md:text-lg">Nova Consulta</h3>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-2">
                      Inicie uma conversa contextualizada.
                    </p>
                  </Card>

                  <Card
                    className="cursor-pointer rounded-md border-primary/20 p-4 shadow-none transition-colors hover:border-primary/40 md:p-6 group"
                    onClick={() => navigate({ to: "/jurisprudencia" })}
                  >
                    <Scale className="h-6 w-6 md:h-8 md:w-8 text-primary mb-3 md:mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="font-bold text-base md:text-lg">Jurisprudência</h3>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-2">
                      Busca inteligente de precedentes.
                    </p>
                  </Card>

                  <Card
                    className="cursor-pointer rounded-md border-primary/20 p-4 shadow-none transition-colors hover:border-primary/40 md:p-6 group"
                    onClick={() => navigate({ to: "/relatorios" })}
                  >
                    <TrendingUp className="h-6 w-6 md:h-8 md:w-8 text-primary mb-3 md:mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="font-bold text-base md:text-lg">Estratégico</h3>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-2">
                      Relatórios automatizados.
                    </p>
                  </Card>
                </div>

                <div className="flex flex-col items-center justify-between gap-4 border border-primary/10 bg-primary/5 p-4 md:flex-row md:gap-6 md:p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-primary/20 bg-primary/10 md:h-12 md:w-12">
                      <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm md:text-base">Insights da Sofia</h4>
                      <p className="text-[10px] md:text-xs text-muted-foreground italic">
                        Disponíveis quando houver dados autorizados e verificáveis do tenant.
                      </p>
                    </div>
                  </div>
                  <Button disabled className="w-full gap-2 rounded-md px-6 md:w-auto">
                    Agenda — indisponível <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
