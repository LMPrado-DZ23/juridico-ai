import { useParams, Link } from "@tanstack/react-router";
import { useContract, useUpdateContract } from "../hooks/use-contracts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChevronLeft, 
  FileSignature, 
  Bot, 
  History, 
  FileText,
  Download,
  Share2,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

import { ContractAgentTab } from "@/modules/ai/agents/contract/components/ContractAgentTab";
import { SignatureManager } from "../components/SignatureManager";

export function ContractDetailsPage() {
  const { contractId } = useParams({ from: '/contratos/$contractId' } as any);
  const { data: contract, isLoading, refetch } = useContract(contractId);
  const updateContract = useUpdateContract();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (isLoading) return <div className="p-8 italic text-muted-foreground text-center">Carregando contrato...</div>;
  if (!contract) return <div className="p-8 text-center">Contrato não encontrado.</div>;

  // Use metadata for file_path simulation since it's a Json field
  const metadata = (contract.metadata as any) || {};
  const filePath = metadata.file_path;

  const handleDownloadPDF = async () => {
    if (filePath) {
       const { data } = supabase.storage.from('documents').getPublicUrl(filePath);
       if (data?.publicUrl) {
         window.open(data.publicUrl, '_blank');
         return;
       }
    }
    
    setIsGeneratingPdf(true);
    try {
      toast.info("Gerando arquivo final do contrato...");
      const safeTitle = contract.title.replace(/[^a-z0-9\-_]+/gi, '-').toLowerCase();
      const contractContent = contract.content ?? '';
      const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${contract.title}</title><style>body{font-family:Georgia,serif;max-width:820px;margin:48px auto;line-height:1.65;color:#111827}h1{font-family:Arial,sans-serif;font-size:24px}.meta{font-family:Arial,sans-serif;color:#64748b;font-size:12px;margin-bottom:32px;white-space:normal}.content{white-space:pre-wrap}</style></head><body><h1>${contract.title}</h1><div class="meta">Contrato DZ23 Jurídico.IA • Versão ${contract.version} • ${new Date().toLocaleString('pt-BR')}</div><div class="content">${contractContent.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char] || char))}</div></body></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${safeTitle || 'contrato'}-final.html`;
      link.click();
      URL.revokeObjectURL(url);

      await updateContract.mutateAsync({
        id: contract.id,
        data: { 
          metadata: { ...metadata, final_file_generated_at: new Date().toISOString(), final_file_name: link.download }
        } as any
      });
      
      toast.success("Arquivo final baixado com sucesso.");
      refetch();
    } catch (err) {
      toast.error("Erro ao gerar PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSendForSignature = () => {
    // Jump to the signatures tab
    const signatureTab = document.querySelector('[value="signatures"]') as HTMLElement;
    signatureTab?.click();
    toast.info("Configure os signatários abaixo para enviar.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild className="rounded-full h-10 w-10">
            <Link to="/contratos">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{contract.title}</h1>
              <Badge variant="secondary" className="capitalize">{contract.status}</Badge>
            </div>
            <p className="text-muted-foreground text-sm">Versão v{contract.version} • Criado em {format(new Date(contract.created_at), "dd/MM/yyyy")}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="rounded-full gap-2" 
            onClick={handleDownloadPDF} 
            disabled={isGeneratingPdf}
          >
            {isGeneratingPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            PDF
          </Button>
          <Button className="rounded-full gap-2" onClick={handleSendForSignature}>
            <Share2 className="h-4 w-4" />
            Enviar para Assinatura
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b bg-muted/20">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Vínculos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Cliente</p>
                <p className="text-sm font-bold">{contract.client?.name || 'Não vinculado'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Processo</p>
                <p className="text-sm font-medium">{contract.process?.title || 'Nenhum processo'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Template Utilizado</p>
                <Badge variant="outline" className="text-[10px]">{contract.template?.name || 'Personalizado'}</Badge>
              </div>
            </CardContent>
          </Card>

          {contract.status === 'pending' && (
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-amber-800">Aguardando Assinaturas</p>
                  <p className="text-[10px] text-amber-700">Este documento está em processo de coleta de assinaturas e não pode ser editado.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-8 mb-6 overflow-x-auto">
              <TabsTrigger value="content" className="tab-trigger-premium">
                <FileText className="h-4 w-4 mr-2" />
                Minuta
              </TabsTrigger>
              <TabsTrigger value="sofia" className="tab-trigger-premium text-primary">
                <Bot className="h-4 w-4 mr-2" />
                Sofia Contratual
              </TabsTrigger>
              <TabsTrigger value="signatures" className="tab-trigger-premium">
                <FileSignature className="h-4 w-4 mr-2" />
                Assinaturas
              </TabsTrigger>
              <TabsTrigger value="history" className="tab-trigger-premium">
                <History className="h-4 w-4 mr-2" />
                Histórico
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="mt-0">
              <Card className="min-h-[500px]">
                <CardContent className="p-8 prose prose-slate max-w-none">
                  <div className="font-serif text-lg leading-relaxed whitespace-pre-wrap">
                    {contract.content}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sofia" className="mt-0">
              <ContractAgentTab contractId={contractId} />
            </TabsContent>

            <TabsContent value="signatures" className="mt-0">
              <SignatureManager contractId={contractId} />
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/10">
                <History className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground">Histórico de versões e alterações.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}