import { createFileRoute } from '@tanstack/react-router';
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Building2, Hash, Loader2, CreditCard, Users, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PermissionGate } from "../components/auth/PermissionGate";

export const Route = createFileRoute('/minha-empresa')({
  component: MyCompanyPage,
});

function MyCompanyPage() {
  const { profile } = useAuth();
  const [name, setName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [saving, setSaving] = useState(false);
  
  const { data: company, refetch } = useQuery({
    queryKey: ['my-company', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return null;
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', profile.company_id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  const { data: usage } = useQuery({
    queryKey: ['subscription-usage', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return null;
      const { data, error } = await supabase
        .from('subscription_usage_stats')
        .select('*')
        .eq('company_id', profile.company_id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  useEffect(() => {
    if (company) {
      setName(company.name || '');
      setTaxId(company.tax_id || '');
    }
  }, [company]);

  const handleSave = async () => {
    if (!profile?.company_id) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({ name, tax_id: taxId })
        .eq('id', profile.company_id);
      
      if (error) throw error;
      toast.success("Dados atualizados!");
      refetch();
    } catch (error: any) {
      console.error("Erro ao salvar empresa:", error);
      toast.error("Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-8 space-y-8 animate-in fade-in duration-500 max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm border border-primary/20">
            <Building2 size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Minha Empresa</h1>
            <p className="text-muted-foreground">Gerencie as informações institucionais do seu escritório.</p>
          </div>
        </div>
        <PermissionGate permission="settings.view">
          <Button onClick={handleSave} disabled={saving} className="rounded-full px-8">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Salvar Alterações
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-3 border-b bg-muted/20">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Building2 size={16} className="text-primary" /> Nome do Escritório
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <PermissionGate 
              permission="settings.view" 
              fallback={<p className="text-xl font-bold py-2">{company?.name || 'Não informado'}</p>}
            >
              <Input 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Ex: Silva & Associados"
                className="text-lg font-medium h-12"
              />
            </PermissionGate>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-3 border-b bg-muted/20">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Hash size={16} className="text-primary" /> CNPJ / Registro
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <PermissionGate 
              permission="settings.view" 
              fallback={<p className="text-xl font-bold py-2">{company?.tax_id || 'Não informado'}</p>}
            >
              <Input 
                value={taxId} 
                onChange={(e) => setTaxId(e.target.value)} 
                placeholder="00.000.000/0000-00"
                className="text-lg font-medium h-12 font-mono"
              />
            </PermissionGate>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-primary flex items-center gap-2">
              <CreditCard size={16} /> Plano Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-black text-primary uppercase">{usage?.plan_name || 'Individual'}</p>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-bold">
                {usage ? 'Ativo' : 'Trial'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Users size={16} /> Usuários
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-2xl font-bold">{usage?.current_users || 1} de {usage?.max_users || 1}</p>
              <p className="text-xs text-muted-foreground italic">Assentos utilizados no escritório</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm md:col-span-2">
          <CardHeader className="pb-3 border-b bg-muted/20">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary" /> Identificadores do Sistema
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-muted-foreground">ID da Empresa (Workspace)</span>
              <p className="font-mono text-sm bg-muted p-2 rounded border border-dashed">{profile?.company_id || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-muted-foreground">Status da Assinatura</span>
              <div>
                <Badge className="bg-green-500 hover:bg-green-600">Assinatura Verificada</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
