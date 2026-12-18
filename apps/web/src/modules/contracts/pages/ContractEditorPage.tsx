import { useState } from "react";
import { useCreateContract, useContractTemplates } from "../hooks/use-contracts";
import { useClients } from "@/modules/crm/hooks/use-crm";
import { useProcesses } from "@/modules/legal-process/hooks/use-process";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronLeft, Save, Variable, Sparkles, Wand2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";

export function ContractEditorPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const createContract = useCreateContract();
  const { data: templates } = useContractTemplates();
  const { data: clients } = useClients();
  const { data: processes } = useProcesses();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    client_id: "",
    process_id: "",
    template_id: "",
    status: "draft" as const
  });

  const [isImproving, setIsImproving] = useState(false);

  const handleTemplateChange = (templateId: string) => {
    const template = templates?.find(t => t.id === templateId);
    if (template) {
      setFormData(prev => ({
        ...prev,
        template_id: templateId,
        content: template.content,
        title: prev.title || template.name
      }));
    }
  };

  const handleSave = async () => {
    if (!formData.title?.trim()) {
      toast.error("Título obrigatório", { description: "Informe um título para identificar este contrato." });
      return;
    }
    if (!formData.content?.trim()) {
      toast.error("Conteúdo obrigatório", { description: "O contrato não pode ser salvo vazio." });
      return;
    }


    try {
      await createContract.mutateAsync({ ...formData, company_id: profile?.company_id } as any);
      navigate({ to: "/contratos" });
    } catch (err) {
      // toast handled in hook
    }
  };

  const handleImproveWithSofia = async () => {
    if (!formData.content) {
       toast.error("Escreva algo primeiro para Sofia melhorar.");
       return;
    }
    
    setIsImproving(true);
    toast.info("Sofia está refinando os termos jurídicos...");
    
    try {
      // Simulate AI improvement
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const improvedContent = formData.content + "\n\n[Cláusula Adicional Sugerida pela Sofia]: Fica estabelecido o foro da comarca da Capital do Estado para dirimir quaisquer dúvidas oriundas deste instrumento, com renúncia expressa a qualquer outro, por mais privilegiado que seja.";
      
      setFormData(prev => ({ ...prev, content: improvedContent }));
      toast.success("Conteúdo aprimorado com sucesso!");
    } catch (err) {
      toast.error("Sofia encontrou um erro ao processar.");
    } finally {
      setIsImproving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate({ to: '/contratos' })} className="rounded-full">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Novo Contrato</h1>
            <p className="text-sm text-muted-foreground">Crie ou edite minutas contratuais utilizando modelos dinâmicos.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="rounded-full gap-2 border-primary/20 text-primary hover:bg-primary/5"
            onClick={handleImproveWithSofia}
            disabled={isImproving}
          >
            {isImproving ? <Sparkles className="h-4 w-4 animate-pulse" /> : <Wand2 className="h-4 w-4" />}
            Melhorar com Sofia
          </Button>
          <Button onClick={handleSave} disabled={createContract.isPending} className="rounded-full">
            <Save className="mr-2 h-4 w-4" />
            {createContract.isPending ? "Salvando..." : "Salvar Contrato"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Editor Area */}
        <div className="lg:col-span-3">
          <Card className="min-h-[600px] border-none shadow-sm">
            <CardHeader className="pb-3 border-b">
              <Input 
                placeholder="Título do Contrato" 
                className="text-xl font-bold border-none bg-transparent focus-visible:ring-0 px-0 h-auto"
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea 
                placeholder="Comece a escrever seu contrato aqui ou selecione um modelo..." 
                className="min-h-[500px] border-none focus-visible:ring-0 px-0 resize-none font-serif text-lg leading-relaxed"
                value={formData.content}
                onChange={e => setFormData(prev => ({ ...prev, content: e.target.value }))}
              />
            </CardContent>
          </Card>
        </div>

        {/* Settings / Variables Area */}
        <div className="space-y-6">
          <Card className="shadow-sm border-none">
            <CardHeader>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Configurações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Modelo Base</Label>
                <Select value={formData.template_id} onValueChange={handleTemplateChange}>
                  <SelectTrigger className="bg-muted/50 border-none">
                    <SelectValue placeholder="Selecione um modelo" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates?.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Vincular Cliente</Label>
                <Select value={formData.client_id} onValueChange={val => setFormData(prev => ({ ...prev, client_id: val }))}>
                  <SelectTrigger className="bg-muted/50 border-none">
                    <SelectValue placeholder="Opcional" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Processo Relacionado</Label>
                <Select value={formData.process_id} onValueChange={val => setFormData(prev => ({ ...prev, process_id: val }))}>
                  <SelectTrigger className="bg-muted/50 border-none">
                    <SelectValue placeholder="Opcional" />
                  </SelectTrigger>
                  <SelectContent>
                    {processes?.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-none bg-primary/5">
            <CardHeader>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Variable className="h-4 w-4 text-primary" />
                Variáveis Disponíveis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                "{{cliente_nome}}",
                "{{cliente_cpf}}",
                "{{processo_numero}}",
                "{{advogado_nome}}",
                "{{data_hoje}}"
              ].map(v => (
                <div key={v} className="px-2 py-1 bg-background rounded border text-[11px] font-mono cursor-pointer hover:border-primary transition-colors"
                  onClick={() => setFormData(prev => ({ ...prev, content: prev.content + v }))}
                >
                  {v}
                </div>
              ))}
              <p className="text-[10px] text-muted-foreground mt-2 italic">Clique para inserir no editor.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}