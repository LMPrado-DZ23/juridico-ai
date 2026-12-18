import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { supabase } from "../integrations/supabase/client";
import { redirect } from "@tanstack/react-router";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/planos")({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      throw redirect({ to: '/dashboard' });
    }
  },
  head: () => ({
    meta: [
      { title: "Planos e Preços — DZ23 Jurídico.IA" },
      { name: "description", content: "Escolha o plano DZ23 Jurídico.IA ideal para seu escritório: Starter, Professional ou Enterprise. Teste 7 dias grátis, sem cartão." },
      { property: "og:title", content: "Planos e Preços — DZ23 Jurídico.IA" },
      { property: "og:description", content: "Planos DZ23 Jurídico.IA para escritórios de todos os tamanhos. Comece com 7 dias grátis." },
      { property: "og:url", content: `${SITE_URL}/planos` },
      { property: "og:type", content: "product" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/planos` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "DZ23 Jurídico.IA",
          description: "Plataforma de IA jurídica para escritórios de advocacia.",
          brand: { "@type": "Brand", name: "DZ23 Jurídico.IA" },
          offers: [
            { "@type": "Offer", name: "Starter", priceCurrency: "BRL", price: "97", url: `${SITE_URL}/planos` },
            { "@type": "Offer", name: "Professional", priceCurrency: "BRL", price: "297", url: `${SITE_URL}/planos` },
            { "@type": "Offer", name: "Enterprise", priceCurrency: "BRL", price: "997", url: `${SITE_URL}/planos` },
          ],
        }),
      },
    ],
  }),
  component: PlanosPage,
});

function PricingCard({ 
  title, 
  price, 
  features, 
  highlighted = false, 
  buttonText = "Começar Agora", 
  buttonLink = "/auth/register" 
}: { 
  title: string, 
  price: string, 
  features: string[], 
  highlighted?: boolean,
  buttonText?: string,
  buttonLink?: string
}) {
  return (
    <Card className={`relative flex flex-col h-full overflow-hidden ${highlighted ? 'border-2 border-primary shadow-2xl scale-105 z-10' : 'border-slate-200'}`}>
      {highlighted && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black px-4 py-1 rounded-b-lg whitespace-nowrap uppercase tracking-widest">
          MAIS POPULAR
        </div>
      )}
      <CardHeader className="text-center pt-10">
        <CardTitle className="text-sm font-black text-muted-foreground uppercase tracking-widest">{title}</CardTitle>
        <div className="mt-4 flex items-baseline justify-center gap-1">
          <span className="text-slate-400 text-lg font-bold">R$</span>
          <span className="text-5xl font-black tracking-tighter text-slate-900">{price}</span>
          <span className="text-slate-400 text-sm font-medium">/mês</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow px-8 py-6">
        <ul className="space-y-4">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600 font-medium">
              <div className="mt-1 bg-green-500/10 p-0.5 rounded-full">
                <Check className="h-3.5 w-3.5 text-green-600" />
              </div>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="p-8 pt-0">
        <Button 
          className={`w-full h-12 text-base font-bold rounded-full ${highlighted ? 'bg-primary hover:bg-primary/90 text-white' : 'border-primary/20 text-primary hover:bg-primary/5'}`} 
          variant={highlighted ? 'default' : 'outline'} 
          asChild
        >
          <Link to={buttonLink as any}>{buttonText}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function PlanosPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
      {/* Mini Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 group">
            <ArrowLeft className="h-4 w-4 text-slate-600 group-hover:text-primary transition-colors" />
            <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">Voltar</span>
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <span className="font-black text-slate-900 tracking-tight">DZ23 Jurídico.IA</span>
          </div>
          <div className="w-16"></div>
        </div>
      </header>

      <main className="py-20 lg:py-32 bg-gradient-to-b from-white to-slate-50/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h1 className="text-5xl lg:text-7xl font-black tracking-tighter text-slate-900 mb-6">
              Planos e Preços
            </h1>
            <p className="text-xl text-slate-500 font-medium leading-relaxed">
              Escolha a potência ideal para a sua advocacia. Sem fidelidade, cancele quando quiser.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
            <PricingCard 
              title="Starter" 
              price="299" 
              features={[
                "10 Peças Geradas por mês",
                "50 Análises OCR por mês",
                "20 Buscas Jurisprudenciais",
                "Sofia IA Modelo Padrão",
                "Suporte via e-mail",
                "Exportação em PDF e Word"
              ]} 
            />
            
            <PricingCard 
              title="Profissional" 
              price="599" 
              highlighted={true}
              features={[
                "50 Peças Geradas por mês",
                "200 Análises OCR por mês",
                "100 Buscas Jurisprudenciais",
                "Sofia IA — Motor Multiagente",
                "Suporte VIP prioritário",
                "Análise de contratos avançada",
                "Dashboards de performance"
              ]} 
            />
            
            <PricingCard 
              title="Escritório" 
              price="1.499" 
              buttonText="Falar com Vendas"
              buttonLink="/auth/register" 
              features={[
                "200 Peças Geradas por mês",
                "1000 Análises OCR por mês",
                "500 Buscas Jurisprudenciais",
                "Multi-usuário (até 10 usuários)",
                "API Pública para integração",
                "Gerente de Conta dedicado",
                "Treinamento personalizado"
              ]} 
            />
          </div>

          <div className="mt-32 text-center max-w-2xl mx-auto border border-dashed border-primary/20 rounded-3xl p-10 bg-white shadow-sm">
            <h3 className="text-2xl font-black mb-2 tracking-tight">Precisa de algo sob medida?</h3>
            <p className="text-slate-500 font-medium mb-8">Oferecemos soluções personalizadas para grandes departamentos jurídicos e tribunais.</p>
            <Button className="bg-primary hover:bg-primary/90 text-white font-bold rounded-full px-8 h-12" asChild>
              <Link to="/auth/register">Entre em contato conosco</Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t py-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
            © 2026 DZ23 Jurídico.IA — A Inteligência que Defende o Seu Direito.
          </p>
        </div>
      </footer>
    </div>
  );
}