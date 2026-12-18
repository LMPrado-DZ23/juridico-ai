import { useState } from "react";
import { useWhatsAppInstances, useWhatsAppMessages, useSendWhatsApp, useWhatsAppTemplates } from "@/hooks/use-whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Smartphone, Settings, Bell, Clock, FileText } from "lucide-react";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function WhatsAppCentral() {
  const { data: instances, isLoading: loadingInstances } = useWhatsAppInstances();
  const { data: messages, isLoading: loadingMessages } = useWhatsAppMessages();
  const { data: templates } = useWhatsAppTemplates();
  const sendMessage = useSendWhatsApp();

  const [activeInstance, setActiveInstance] = useState<string>("");
  const [targetNumber, setToNumber] = useState("");
  const [content, setContent] = useState("");

  const handleSend = async () => {
    if (!activeInstance || !targetNumber || !content) return;
    await sendMessage.mutateAsync({
      instanceId: activeInstance,
      toNumber: targetNumber,
      content
    });
    setContent("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">WhatsApp Jurídico</h1>
          <p className="text-muted-foreground">Central de comunicação automatizada e vinculada aos processos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full gap-2">
            <Settings size={16} /> Configurar APIs
          </Button>
          <Button className="rounded-full gap-2">
            <Bell size={16} /> Automações
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Smartphone size={16} className="text-primary" />
                Instâncias Conectadas
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {loadingInstances ? (
                <div className="space-y-2">
                  <div className="h-10 bg-muted animate-pulse rounded" />
                </div>
              ) : instances?.length === 0 ? (
                <div className="text-center py-4 text-xs text-muted-foreground italic">Nenhuma instância ativa.</div>
              ) : instances?.map((inst) => (
                <div 
                  key={inst.id} 
                  onClick={() => setActiveInstance(inst.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${activeInstance === inst.id ? 'border-primary bg-primary/5 ring-1 ring-primary/20' : 'hover:bg-muted/50'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{inst.name}</span>
                    <Badge variant={inst.status === 'connected' ? 'secondary' : 'outline'} className="text-[10px] h-4">
                      {inst.status === 'connected' ? 'Ativo' : 'Offline'}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1 capitalize">Provedor: {inst.provider}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText size={16} className="text-primary" />
                Templates Homologados
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2">
              {templates?.length === 0 ? (
                <p className="text-xs text-muted-foreground italic text-center">Nenhum template cadastrado.</p>
              ) : (
                templates?.map(t => (
                  <div key={t.id} className="p-2 border rounded text-xs hover:border-primary cursor-pointer" onClick={() => setContent(t.content)}>
                    <span className="font-bold block mb-1">{t.name}</span>
                    <p className="text-muted-foreground line-clamp-2 italic">"{t.content}"</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="send" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-8 mb-6">
              <TabsTrigger value="send" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 py-3 font-semibold">
                <Send size={16} className="mr-2" /> Enviar Mensagem
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-0 py-3 font-semibold">
                <Clock size={16} className="mr-2" /> Histórico de Envios
              </TabsTrigger>
            </TabsList>

            <TabsContent value="send" className="mt-0 space-y-6">
              <Card className="border-primary/20 shadow-sm">
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Número do Cliente (DDI + DDD + Numero)</Label>
                      <Input 
                        placeholder="Ex: 5511999999999" 
                        value={targetNumber}
                        onChange={e => setToNumber(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Vincular Processo (Opcional)</Label>
                      <Select>
                        <SelectTrigger className="rounded-md">
                          <SelectValue placeholder="Selecione para vincular" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Nenhum</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Mensagem</Label>
                    <Textarea 
                      placeholder="Escreva sua mensagem aqui ou selecione um template..." 
                      className="min-h-[150px] resize-none"
                      value={content}
                      onChange={e => setContent(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button 
                      className="rounded-full gap-2 px-8" 
                      disabled={!activeInstance || !targetNumber || !content || sendMessage.isPending}
                      onClick={handleSend}
                    >
                      <Send size={16} /> Enviar via WhatsApp
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              <div className="space-y-4">
                {loadingMessages ? (
                  <div className="text-center py-12 italic">Carregando histórico...</div>
                ) : messages?.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl bg-card">
                    <MessageSquare size={48} className="mx-auto text-muted-foreground opacity-10 mb-4" />
                    <p className="text-muted-foreground">Nenhuma mensagem registrada no histórico.</p>
                  </div>
                ) : (
                  messages?.map(msg => (
                    <Card key={msg.id}>
                      <CardContent className="p-4 flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${msg.direction === 'inbound' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                               <Smartphone size={20} />
                            </div>
                            <div>
                               <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm">{msg.direction === 'inbound' ? msg.from_number : msg.to_number}</span>
                                  <Badge variant="outline" className="text-[9px] h-4 uppercase">{msg.status}</Badge>
                               </div>
                               <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{msg.content}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Data</p>
                            <p className="text-[10px]">{format(new Date(msg.created_at), 'dd/MM/yyyy HH:mm')}</p>
                         </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
