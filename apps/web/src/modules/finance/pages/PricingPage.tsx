import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Shield, Users, HardDrive, Brain, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { billingService } from "@/modules/core/services/billingService";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { useState } from "react";

export function PricingPage() {
  const { profile, loading } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const { data: plans } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => {
      const { data, error } = await supabase.from('core_subscription_plans').select('*').order('price_monthly');
      if (error) throw error;
      return data;
    }
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription', profile?.company_id],
    queryFn: () => profile?.company_id ? billingService.getSubscription(profile.company_id) : null,
    enabled: !!profile?.company_id
  });

  const checkoutMutation = useMutation({
    mutationFn: async ({ planId, cycle }: { planId: string, cycle: 'monthly' | 'yearly' }) => {
      if (!profile?.company_id) throw new Error("Empresa não identificada");
      setLoadingPlan(planId);
      return billingService.createCheckout(profile.company_id, planId, cycle);
    },
    onSuccess: (data) => {
      toast.success("Redirecionando para o checkout...");
      window.location.href = data.url;
    },
    onError: (error: any) => {
      toast.error("Erro ao iniciar checkout: " + error.message);
      setLoadingPlan(null);
    }
  });

  const handleSubscribe = (planId: string) => {
    if (!profile?.company_id) {
      toast.error("Erro: Empresa não identificada.");
      return;
    }
    checkoutMutation.mutate({ planId, cycle: 'monthly' });
  };

  if (loading) {
    return (
      <div className="py-12 space-y-12 animate-in fade-in">
        <div className="text-center space-y-4">
          <Skeleton className="h-10 w-64 mx-auto" />
          <Skeleton className="h-4 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-[400px] rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!profile) return null;


  return (
    <div className="py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black tracking-tighter">Escolha o futuro do seu escritório</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">Planos flexíveis com inteligência artificial Sofia inclusa para todos os tamanhos de bancas.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">
        {plans?.map((plan: any) => {
          const isCurrent = subscription?.plan_id === plan.id;
          const config = plan.config as any;

          return (
            <Card key={plan.id} className={plan.code === 'pro' ? "border-primary shadow-xl scale-105 z-10" : ""}>
              <CardHeader className="text-center">
                {plan.code === 'pro' && <Badge className="w-fit mx-auto mb-2">MAIS POPULAR</Badge>}
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-black">R$ {plan.price_monthly}</span>
                  <span className="text-muted-foreground">/mês</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{plan.description || "Potencialize sua advocacia."}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-sm">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Até {config?.max_users === 999 ? 'Ilimitados' : config?.max_users} usuários</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <HardDrive className="h-4 w-4 text-primary" />
                    <span>{config?.vault_storage_gb}GB Armazenamento</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Brain className="h-4 w-4 text-primary" />
                    <span>{config?.ai_tokens_monthly?.toLocaleString()} tokens Sofia /mês</span>
                  </div>
                </div>

                <div className="pt-4 border-t space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Check className="h-3 w-3 text-green-500" />
                    <span>{config?.monthly_documents} documentos/mês</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Check className="h-3 w-3 text-green-500" />
                    <span>{config?.signatures_per_month} assinaturas/mês</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full rounded-full font-bold" 
                  variant={isCurrent ? "outline" : (plan.code === 'pro' ? "default" : "outline")}
                  disabled={isCurrent || loadingPlan === plan.id}
                  onClick={() => handleSubscribe(plan.id)}
                >
                  {loadingPlan === plan.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isCurrent ? "Plano Atual" : (plan.price_monthly === "0.00" ? "Começar Grátis" : "Assinar Agora")}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="max-w-4xl mx-auto bg-muted/30 p-8 rounded-3xl border border-dashed text-center">
        <Shield className="h-10 w-10 mx-auto mb-4 text-primary opacity-50" />
        <h3 className="font-bold">Segurança de Nível Bancário</h3>
        <p className="text-sm text-muted-foreground">Todos os pagamentos são processados em ambiente seguro com criptografia ponta-a-ponta.</p>
      </div>
    </div>
  );
}
