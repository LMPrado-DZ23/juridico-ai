import { useState } from "react";
import { useContractInterview } from "../hooks/useContractInterview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, ShieldAlert, CheckCircle2, RefreshCw } from "lucide-react";

interface SofiaInterviewProps {
  blueprintId: string;
}

import { useGenerateMinuta } from "../hooks/useContractIA";

export const SofiaInterview = ({ blueprintId }: SofiaInterviewProps) => {
  const { history, collectedData, sendMessage, isProcessing, riskLevel, interviewId } = useContractInterview(blueprintId);
  const [input, setInput] = useState("");
  const generateMinuta = useGenerateMinuta();

  const handleGenerate = async () => {
    if (!interviewId) return;
    await generateMinuta.mutateAsync({ interviewId, riskProfile: riskLevel });
  };


  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;
    const currentInput = input;
    setInput("");
    await sendMessage(currentInput);
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Alto': return 'bg-red-100 text-red-700 border-red-200';
      case 'Médio': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[700px]">
      <Card className="lg:col-span-2 flex flex-col shadow-xl border-primary/10">
        <CardHeader className="border-b bg-muted/30 py-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Entrevista Sofia: Montagem de Minuta
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-4">
              {history.length === 0 && (
                <div className="bg-primary/5 p-4 rounded-2xl text-sm italic">
                  Olá! Sou a Sofia. Vamos montar seu contrato? Me conte sobre as partes e o objeto.
                </div>
              )}
              {history.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted border border-border'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isProcessing && (
                <div className="flex justify-start">
                  <div className="bg-muted p-4 rounded-2xl flex items-center gap-2 text-sm italic animate-pulse text-muted-foreground">
                    <RefreshCw className="h-3 w-3 animate-spin" />
                    Sofia está processando...
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="p-4 border-t bg-background">
            <div className="flex gap-2">
              <Input 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ex: O locador é João Silva, CPF 123..."
                className="rounded-full h-12"
                disabled={isProcessing}
              />
              <Button 
                onClick={handleSend} 
                className="rounded-full w-12 h-12 p-0"
                disabled={isProcessing}
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="shadow-lg border-primary/10 overflow-hidden">
          <CardHeader className="bg-primary/5 pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" />
              Indicador de Risco DZ23
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className={`text-center py-4 rounded-xl border-2 font-black uppercase text-2xl ${getRiskColor(riskLevel)}`}>
              {riskLevel}
            </div>
            <p className="text-[10px] text-muted-foreground mt-3 italic">
              Classificação baseada em garantias, prazos e volumetria financeira extraída pela Sofia.
            </p>
          </CardContent>
        </Card>

        <Card className="flex-1 shadow-lg border-primary/10 overflow-hidden">
          <CardHeader className="bg-muted/30 pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              Dados Coletados
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-3">
                {Object.entries(collectedData).length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">Nenhum dado extraído ainda.</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(collectedData).map(([key, val]) => (
                      <div key={key} className="flex flex-col border-b pb-2 last:border-0">
                        <span className="text-[9px] font-black uppercase text-muted-foreground">{key.replace(/_/g, ' ')}</span>
                        <span className="text-xs font-semibold truncate">{String(val)}</span>
                      </div>
                    ))}
                    <Button 
                      className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl"
                      onClick={handleGenerate}
                      disabled={generateMinuta.isPending || Object.keys(collectedData).length < 3}
                    >
                      {generateMinuta.isPending ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                      Gerar Minuta V1
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
