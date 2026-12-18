import { createFileRoute, Link } from "@tanstack/react-router";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso — DZ23 Jurídico.IA" },
      { name: "description", content: "Termos e condições de uso da plataforma DZ23 Jurídico.IA para escritórios e profissionais de advocacia." },
      { property: "og:title", content: "Termos de Uso — DZ23 Jurídico.IA" },
      { property: "og:description", content: "Regras de uso, responsabilidades e condições comerciais da plataforma DZ23 Jurídico.IA." },
      { property: "og:url", content: `${SITE_URL}/termos` },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/termos` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 text-foreground">
      <Link to="/" className="text-sm text-primary hover:underline">← Voltar</Link>
      <h1 className="mt-6 text-4xl font-bold">Termos de Uso</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 29 de junho de 2026</p>

      <section className="prose prose-invert mt-8 space-y-6 text-sm leading-relaxed">
        <h2 className="text-xl font-semibold">1. Aceitação</h2>
        <p>Ao criar conta no DZ23 Jurídico.IA, você concorda com estes Termos e com a <Link to="/privacidade" className="text-primary hover:underline">Política de Privacidade</Link>.</p>

        <h2 className="text-xl font-semibold">2. Objeto</h2>
        <p>A Plataforma fornece ferramentas SaaS de gestão jurídica, IA assistencial (Sofia), assinatura eletrônica, vault documental e CRM para profissionais e escritórios de advocacia.</p>

        <h2 className="text-xl font-semibold">3. Uso da Inteligência Artificial</h2>
        <p>A Sofia IA é uma <strong>ferramenta de apoio</strong>. As respostas geradas <strong>não substituem o juízo profissional do advogado</strong>. O usuário é integralmente responsável pela validação e uso final do conteúdo.</p>

        <h2 className="text-xl font-semibold">4. Planos e Pagamento</h2>
        <p>Os planos vigentes (Free, Starter, Pro, Business, Enterprise) e respectivos limites de uso estão descritos em <Link to="/planos" className="text-primary hover:underline">/planos</Link>. Cobranças são processadas via Stripe. Cancelamento a qualquer momento; o acesso permanece ativo até o fim do ciclo pago.</p>

        <h2 className="text-xl font-semibold">5. Obrigações do Usuário</h2>
        <ul className="list-disc pl-6">
          <li>Manter sigilo das credenciais.</li>
          <li>Não usar a plataforma para finalidades ilícitas.</li>
          <li>Respeitar o sigilo profissional e a LGPD com relação aos dados de seus clientes.</li>
        </ul>

        <h2 className="text-xl font-semibold">6. Propriedade Intelectual</h2>
        <p>Todo o software, marca, layout e código-fonte são de propriedade exclusiva do DZ23 Jurídico.IA. O conteúdo inserido pelo usuário permanece de sua titularidade.</p>

        <h2 className="text-xl font-semibold">7. Limitação de Responsabilidade</h2>
        <p>A Plataforma é fornecida "no estado em que se encontra". Não nos responsabilizamos por decisões jurídicas tomadas com base em saídas da IA sem validação humana.</p>

        <h2 className="text-xl font-semibold">8. Foro</h2>
        <p>Fica eleito o foro da comarca de São Paulo/SP para dirimir quaisquer questões oriundas destes Termos.</p>
      </section>
    </div>
  );
}
