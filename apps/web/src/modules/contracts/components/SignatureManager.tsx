import { useState } from "react";
import { useSendForSignature, useSignatures } from "@/hooks/use-signatures";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PenTool, Plus, Trash2, Send, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";

interface SignatureManagerProps {
  contractId?: string;
  documentId?: string;
}

export function SignatureManager({ contractId, documentId }: SignatureManagerProps) {
  const { data: signatures, isLoading } = useSignatures({ contractId, documentId });
  const sendForSignature = useSendForSignature();
  const [signers, setSigners] = useState([{ name: "", email: "" }]);

  const addSigner = () => setSigners([...signers, { name: "", email: "" }]);
  const removeSigner = (index: number) => setSigners(signers.filter((_, i) => i !== index));
  
  const updateSigner = (index: number, field: string, value: string) => {
    const updated = [...signers];
    (updated[index] as any)[field] = value;
    setSigners(updated);
  };

  const handleSend = async () => {
    if (signers.some(s => !s.name || !s.email)) return;
    await sendForSignature.mutateAsync({
      contractId,
      documentId,
      signers
    });
    setSigners([{ name: "", email: "" }]);
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="bg-primary/5 pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <PenTool className="h-5 w-5 text-primary" />
            Solicitar Assinaturas Digitais
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-4">
            {signers.map((signer, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end p-3 rounded-lg bg-muted/30">
                <div className="lg:col-span-2 space-y-2">
                  <Label>Nome do Signatário</Label>
                  <Input 
                    value={signer.name} 
                    onChange={e => updateSigner(index, 'name', e.target.value)} 
                    placeholder="Ex: João da Silva"
                  />
                </div>
                <div className="lg:col-span-2 space-y-2">
                  <Label>E-mail</Label>
                  <Input 
                    type="email"
                    value={signer.email} 
                    onChange={e => updateSigner(index, 'email', e.target.value)} 
                    placeholder="joao@email.com"
                  />
                </div>
                {signers.length > 1 && (
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeSigner(index)}>
                    <Trash2 size={18} />
                  </Button>
                )}
              </div>
            ))}
          </div>
          
          <div className="flex justify-between items-center pt-2">
            <Button variant="outline" size="sm" className="rounded-full gap-2" onClick={addSigner}>
              <Plus size={14} /> Adicionar Signatário
            </Button>
            <Button className="rounded-full gap-2" onClick={handleSend} disabled={sendForSignature.isPending}>
              <Send size={14} /> Enviar Documento
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Clock size={16} /> Status das Solicitações
        </h3>
        {isLoading ? (
          <div className="text-center py-8 italic">Carregando...</div>
        ) : signatures?.length === 0 ? (
          <div className="text-center py-8 bg-muted/10 rounded-xl border border-dashed">
            Nenhuma solicitação de assinatura pendente.
          </div>
        ) : (
          signatures?.map((sig: any) => (
            <Card key={sig.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <PenTool size={18} className="text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{sig.provider_name?.toUpperCase() || 'MANUAL'}</span>
                      <Badge variant={sig.status === 'signed' ? 'secondary' : 'default'} className="text-[10px] h-5 capitalize">
                        {sig.status === 'signed' ? 'Assinado' : 'Pendente'}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono mt-1">ID: {sig.external_id || sig.id.substring(0, 8)}</p>
                  </div>
                </div>
                    <div className="flex items-center gap-6">
                   <div className="text-right hidden sm:block">
                     <p className="text-[10px] text-muted-foreground uppercase font-bold">Data de Envio</p>
                     <p className="text-xs">{format(new Date(sig.created_at), 'dd/MM/yyyy HH:mm')}</p>
                   </div>
                   {sig.status === 'signed' ? (
                     <CheckCircle className="text-green-500" size={20} />
                    ) : sig.signing_url ? (
                      <Button variant="ghost" size="sm" className="text-primary text-xs" onClick={() => window.open(sig.signing_url, '_blank')}>
                        Acompanhar
                      </Button>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">Manual interno</Badge>
                   )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}