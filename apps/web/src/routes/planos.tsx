import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../components/ui/card";

const SITE_URL = "https://dz23juridico.com.br";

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
      { property: "og:url", content: `${SITE_URL}/precos` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/precos` }],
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
      className={`relative flex h-full flex-col overflow-hidden rounded-md ${highlighted ? "border border-primary/50 shadow-[0_12px_36px_rgba(30,41,59,0.08)]" : "border-slate-200"}`}
    >
      {highlighted && (
        <div className="absolute left-8 top-0 whitespace-nowrap rounded-b-md bg-primary/10 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-primary">
          Disponibilidade inicial
        </div>
      )}
      <CardHeader className="pt-10 text-left">
        <CardTitle className="text-sm font-semibold tracking-[0.14em] text-muted-foreground">
          {title}
        </CardTitle>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-3xl font-semibold tracking-tight text-slate-900">{price}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow px-8 py-6">
        <ul className="space-y-4 border-t border-slate-100 pt-6">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-sm leading-6 text-slate-600">
              <div className="mt-1 rounded-full bg-green-500/10 p-0.5">
                <Check className="h-3.5 w-3.5 text-green-600" aria-hidden="true" />
              </div>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="p-8 pt-0">
        <Button
          className={`h-12 w-full rounded-md text-base font-semibold ${highlighted ? "bg-primary text-white hover:bg-primary/90" : "border-primary/20 text-primary hover:bg-primary/5"}`}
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
    <div className="min-h-screen overflow-x-hidden bg-slate-50 font-sans text-slate-900">
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 group">
            <ArrowLeft className="h-4 w-4 text-slate-600 group-hover:text-primary transition-colors" />
            <span className="text-sm font-bold text-slate-600 group-hover:text-primary transition-colors">
              Voltar
            </span>
          </Link>
          <img
            src="/dz23-juridico-logo.webp"
            alt="DZ23 Jurídico.IA"
            className="h-10 w-auto max-w-[190px] object-contain object-center"
          />
          <div className="w-16"></div>
        </div>
      </header>

      <main className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-primary">
              CONTRATAÇÃO E DISPONIBILIDADE
            </p>
            <h1 className="mb-6 text-4xl font-semibold tracking-tight text-slate-900 lg:text-5xl">
              Planos e disponibilidade
            </h1>
            <p className="text-lg leading-8 text-slate-600">
              Os preços, limites e condições dependem da contratação. Consulte a equipe antes de
              tomar uma decisão: não há oferta automática de teste ou preço publicado nesta página.
            </p>
            <Link to="/precos" className="mt-4 inline-block text-primary underline">
              Consultar a página de preços
            </Link>
          </div>

          <div className="mx-auto max-w-2xl">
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

          <div className="mx-auto mt-20 max-w-2xl rounded-md border border-slate-200 bg-white p-8 text-center shadow-sm lg:p-10">
            <h2 className="mb-2 text-2xl font-semibold tracking-tight">
              Avalie o piloto para o seu contexto
            </h2>
            <p className="mb-8 text-slate-600">
              O escopo é definido antes da ativação, de acordo com a disponibilidade real dos
              serviços e das integrações.
            </p>
            <Button
              className="h-12 rounded-md bg-primary px-8 font-semibold text-white hover:bg-primary/90"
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
