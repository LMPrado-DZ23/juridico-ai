import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://dz23juridico.com.br";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Termos e condições de uso da plataforma DZ23 Jurídico.IA para escritórios e profissionais de advocacia.",
      },
      { property: "og:title", content: "Termos de Uso — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content:
          "Regras de uso, responsabilidades e condições comerciais da plataforma DZ23 Jurídico.IA.",
      },
      { property: "og:url", content: `${SITE_URL}/termos` },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/termos` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-6 py-12 text-[#10263a] sm:py-16">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:underline"
        >
          ← Voltar ao início
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-violet-700">
          Institucional / transparência
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          Termos de Uso
        </h1>
        <p className="mt-3 text-sm text-slate-600">Última atualização: 29 de junho de 2026</p>

        <section className="mt-10 space-y-6 border-t border-border pt-8 text-base leading-7 text-slate-700">
          <h2 className="text-xl font-semibold">1. Aceitação</h2>
          <p>
            Ao criar conta no DZ23 Jurídico.IA, você concorda com estes Termos e com a{" "}
            <Link
              to="/privacidade"
              className="text-violet-700 underline decoration-1 underline-offset-4 hover:text-violet-800"
            >
              Política de Privacidade
            </Link>
            .
          </p>

          <h2 className="text-xl font-semibold">2. Objeto</h2>
          <p>
            A Plataforma disponibiliza, conforme o ambiente e a contratação aplicáveis, ferramentas
            digitais de apoio ao trabalho jurídico. Os recursos habilitados, limites e integrações
            devem ser confirmados antes do uso.
          </p>

          <h2 className="text-xl font-semibold">3. Uso da Inteligência Artificial</h2>
          <p>
            A Sofia IA é uma <strong>ferramenta de apoio</strong>. As respostas geradas{" "}
            <strong>não substituem o juízo profissional do advogado</strong>. O usuário é
            integralmente responsável pela validação e uso final do conteúdo.
          </p>

          <h2 className="text-xl font-semibold">4. Planos e Pagamento</h2>
          <p>
            Os preços, limites, recursos e condições comerciais aplicáveis devem ser informados na
            contratação. A página de{" "}
            <Link
              to="/precos"
              className="text-violet-700 underline decoration-1 underline-offset-4 hover:text-violet-800"
            >
              planos e disponibilidade
            </Link>{" "}
            não constitui oferta automática nem substitui o instrumento contratual específico.
          </p>

          <h2 className="text-xl font-semibold">5. Obrigações do Usuário</h2>
          <ul className="list-disc pl-6">
            <li>Manter sigilo das credenciais.</li>
            <li>Não usar a plataforma para finalidades ilícitas.</li>
            <li>
              Respeitar o sigilo profissional e a LGPD com relação aos dados de seus clientes.
            </li>
          </ul>

          <h2 className="text-xl font-semibold">6. Propriedade Intelectual</h2>
          <p>
            Os direitos sobre a plataforma, sua marca e seus componentes pertencem aos respectivos
            titulares. O conteúdo inserido pelo usuário permanece sujeito aos direitos e
            responsabilidades aplicáveis à sua origem e ao contrato.
          </p>

          <h2 className="text-xl font-semibold">7. Limitação de Responsabilidade</h2>
          <p>
            A Plataforma é fornecida "no estado em que se encontra". Não nos responsabilizamos por
            decisões jurídicas tomadas com base em saídas da IA sem validação humana.
          </p>

          <h2 className="text-xl font-semibold">8. Foro</h2>
          <p>
            Fica eleito o foro da comarca de São Paulo/SP para dirimir quaisquer questões oriundas
            destes Termos.
          </p>
        </section>
      </main>
    </PublicPageShell>
  );
}
