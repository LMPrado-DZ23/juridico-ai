import { useState, useEffect, useRef } from "react";
import { useChatMessages, useSendMessage } from "../../../hooks/use-chat";
import { toast } from "sonner";

import {
  useAIMessages,
  useSendMessage as useAISendMessage,
  useUpdateMessageFeedback,
} from "../hooks/useAI";
import { Badge } from "../../../components/ui/badge";
import { ShieldCheck, AlertTriangle, ThumbsUp, ThumbsDown, Meh } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { ScrollArea } from "../../../components/ui/scroll-area";
import { Paperclip, Send, Mic, User } from "lucide-react";
import { useAuth } from "../../../hooks/use-auth";
import { format } from "date-fns";
import { memo } from "react";
import { cn } from "../../../lib/utils";

interface ChatMessageView {
  id: string;
  user_id?: string | null;
  role?: string | null;
  content?: string | null;
  created_at: string;
  user?: { full_name: string | null } | null;
  confidence_score?: number | null;
  feedback_status?: string | null;
}

interface ChatWindowProps {
  roomId: string;
  roomTitle: string;
}

export const ChatWindow = memo(
  ({ roomId, roomTitle, isAI = false }: ChatWindowProps & { isAI?: boolean }) => {
    const { user: currentUser } = useAuth();
    const { data: chatMessages, isLoading: loadingChat } = useChatMessages(roomId);
    const { data: aiMessages, isLoading: loadingAI } = useAIMessages(isAI ? roomId : undefined);

    const sendChatMessage = useSendMessage();
    const sendAIMessage = useAISendMessage();
    const updateFeedback = useUpdateMessageFeedback();

    const messages = isAI ? aiMessages : chatMessages;
    const renderedMessages = (messages ?? []) as ChatMessageView[];
    const isLoading = isAI ? loadingAI : loadingChat;

    const [newMessage, setNewMessage] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim()) {
        toast.error("Mensagem vazia", { description: "Digite algo para enviar." });
        return;
      }

      if (isAI) {
        await sendAIMessage.mutateAsync({
          conversation_id: roomId,
          content: newMessage,
          role: "user",
        });
      } else {
        await sendChatMessage.mutateAsync({
          roomId,
          content: newMessage,
        });
      }
      setNewMessage("");
    };

    return (
      <div className="flex flex-col h-full bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{roomTitle}</h3>
              <p className="text-[10px] text-green-500 font-medium">Online</p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8 italic text-muted-foreground">
                Carregando mensagens...
              </div>
            ) : renderedMessages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma mensagem ainda. Comece a conversa!
              </div>
            ) : (
              renderedMessages.map((msg) => {
                const isMine = msg.user_id === currentUser?.id || msg.role === "user";
                const isAIResponse = msg.role === "assistant";

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col max-w-[85%]",
                      isMine ? "ml-auto items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "p-3 rounded-2xl text-sm shadow-sm",
                        isMine
                          ? "bg-primary text-primary-foreground rounded-tr-none"
                          : isAIResponse
                            ? "bg-blue-50 border border-blue-100 text-foreground rounded-tl-none"
                            : "bg-muted text-foreground rounded-tl-none",
                      )}
                    >
                      {!isMine && !isAIResponse && (
                        <p className="text-[10px] font-bold opacity-70 mb-1">
                          {msg.user?.full_name}
                        </p>
                      )}
                      {isAIResponse && (
                        <div className="flex items-center gap-1.5 mb-2 border-b border-blue-200 pb-1.5">
                          <Badge
                            variant="outline"
                            className="text-[9px] bg-blue-100 text-blue-700 border-blue-200 uppercase font-black tracking-tighter"
                          >
                            Sofia Intelligence
                          </Badge>
                          {msg.confidence_score && (
                            <div
                              className={cn(
                                "flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded",
                                msg.confidence_score > 0.9
                                  ? "text-green-600 bg-green-50"
                                  : "text-amber-600 bg-amber-50",
                              )}
                            >
                              {msg.confidence_score > 0.9 ? (
                                <ShieldCheck size={10} />
                              ) : (
                                <AlertTriangle size={10} />
                              )}
                              {Math.round(msg.confidence_score * 100)}% Confiança
                            </div>
                          )}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap">{msg.content ?? ""}</div>

                      {isAIResponse && !msg.feedback_status && (
                        <div className="mt-3 pt-3 border-t border-blue-200 flex items-center gap-2">
                          <span className="text-[10px] text-blue-600 font-bold uppercase mr-2">
                            Essa resposta foi útil?
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-green-600 hover:bg-green-100"
                            onClick={() =>
                              updateFeedback.mutate({ messageId: msg.id, status: "useful" })
                            }
                          >
                            <ThumbsUp size={12} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-amber-600 hover:bg-amber-100"
                            onClick={() =>
                              updateFeedback.mutate({ messageId: msg.id, status: "partial" })
                            }
                          >
                            <Meh size={12} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-red-600 hover:bg-red-100"
                            onClick={() =>
                              updateFeedback.mutate({ messageId: msg.id, status: "incorrect" })
                            }
                          >
                            <ThumbsDown size={12} />
                          </Button>
                        </div>
                      )}

                      {isAIResponse && msg.feedback_status && (
                        <div className="mt-2 flex items-center gap-1">
                          <Badge variant="secondary" className="text-[8px] py-0 px-1 opacity-70">
                            Feedback Registrado
                          </Badge>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] text-muted-foreground mt-1">
                      {format(new Date(msg.created_at), "HH:mm")}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-muted/10">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <Button variant="ghost" size="icon" type="button" className="shrink-0 rounded-full">
              <Paperclip size={20} className="text-muted-foreground" />
            </Button>
            <Input
              placeholder="Digite sua mensagem..."
              className="rounded-full bg-background border-none focus-visible:ring-1"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <Button variant="ghost" size="icon" type="button" className="shrink-0 rounded-full">
              <Mic size={20} className="text-muted-foreground" />
            </Button>
            <Button
              type="submit"
              size="icon"
              className="shrink-0 rounded-full"
              disabled={
                !newMessage.trim() || (isAI ? sendAIMessage.isPending : sendChatMessage.isPending)
              }
            >
              <Send size={18} />
            </Button>
          </form>
        </div>
      </div>
    );
  },
);

ChatWindow.displayName = "ChatWindow";
