import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../components/ui/card";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: "Planos e disponibilidade — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Consulte a disponibilidade, o escopo e as condições de contratação do DZ23 Jurídico.IA.",
      },
      { property: "og:title", content: "Planos e disponibilidade — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Consulte a disponibilidade e as condições de contratação do DZ23 Jurídico.IA.",
      },
      { property: "og:url", content: `${SITE_URL}/planos` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/planos` }],
    scripts: [],
  }),
  component: PlanosPage,
});

function PricingCard({
  title,
  price,
  features,
  highlighted = false,
}: {
  title: string;
  price: string;
  features: string[];
  highlighted?: boolean;
}) {
  return (
    <Card
      className={`relative flex flex-col h-full overflow-hidden ${highlighted ? "border-2 border-primary shadow-2xl scale-105 z-10" : "border-slate-200"}`}
    >
      {highlighted && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black px-4 py-1 rounded-b-lg whitespace-nowrap uppercase tracking-widest">
          MAIS POPULAR
        </div>
      )}
      <CardHeader className="text-center pt-10">
        <CardTitle className="text-sm font-black text-muted-foreground uppercase tracking-widest">
          {title}
        </CardTitle>
        <div className="mt-4 flex items-baseline justify-center gap-1">
          <span className="text-3xl font-black tracking-tight text-slate-900">{price}</span>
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
          className={`w-full h-12 text-base font-bold rounded-full ${highlighted ? "bg-primary hover:bg-primary/90 text-white" : "border-primary/20 text-primary hover:bg-primary/5"}`}
          variant={highlighted ? "default" : "outline"}
          asChild
        >
          <Link to="/auth/register">Criar acesso</Link>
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
            <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">
              Voltar
            </span>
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
              Planos e disponibilidade
            </h1>
            <p className="text-xl text-slate-500 font-medium leading-relaxed">
              Os preços, limites e condições dependem da contratação. Consulte a equipe antes de
              tomar uma decisão: não há oferta automática de teste ou preço publicado nesta página.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <PricingCard
              title="Piloto e contratação"
              price="Sob consulta"
              features={[
                "Escopo e disponibilidade definidos antes da ativação",
                "Limites e serviços informados na contratação",
                "Recursos sujeitos à implantação e aos serviços autorizados",
                "Revisão humana nas decisões sensíveis",
              ]}
            />
          </div>

          <div className="mt-32 text-center max-w-2xl mx-auto border border-dashed border-primary/20 rounded-3xl p-10 bg-white shadow-sm">
            <h3 className="text-2xl font-black mb-2 tracking-tight">Precisa de algo sob medida?</h3>
            <p className="text-slate-500 font-medium mb-8">
              Oferecemos soluções personalizadas para grandes departamentos jurídicos e tribunais.
            </p>
            <Button
              className="bg-primary hover:bg-primary/90 text-white font-bold rounded-full px-8 h-12"
              asChild
            >
              <Link to="/auth/register">Solicitar participação no piloto</Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t py-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">
            © 2026 DZ23 Jurídico.IA — apoio digital ao trabalho jurídico.
          </p>
        </div>
      </footer>
    </div>
  );
}
