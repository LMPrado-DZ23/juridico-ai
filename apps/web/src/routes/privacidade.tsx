import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://dz23juridico.com.br";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Política de Privacidade do DZ23 Jurídico.IA conforme a Lei Geral de Proteção de Dados (LGPD).",
      },
      { property: "og:title", content: "Política de Privacidade — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content:
          "Como o DZ23 Jurídico.IA coleta, armazena e protege dados dos usuários e clientes, conforme a LGPD.",
      },
      { property: "og:url", content: `${SITE_URL}/privacidade` },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacidade` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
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
          Institucional / proteção de dados
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-sm text-slate-600">Última atualização: 29 de junho de 2026</p>

        <section className="mt-10 space-y-6 border-t border-border pt-8 text-base leading-7 text-slate-700">
          <h2 className="text-xl font-semibold">1. Controlador de Dados</h2>
          <p>
            Esta política explica, em linguagem geral, como o DZ23 Jurídico.IA trata dados pessoais
            quando a plataforma é utilizada. A definição das partes responsáveis pelo tratamento
            pode variar conforme a relação contratual e deve ser confirmada no momento da
            contratação.
          </p>

          <h2 className="text-xl font-semibold">2. Dados Coletados</h2>
          <ul className="list-disc pl-6">
            <li>
              Identificação e contato, quando necessários para criar ou administrar uma conta.
            </li>
            <li>
              Conteúdo profissional enviado ou consultado pelo usuário, conforme o uso contratado.
            </li>
            <li>
              Dados técnicos e de segurança necessários para operar, proteger e diagnosticar o
              serviço.
            </li>
            <li>Dados de cobrança, quando houver contratação de serviço pago.</li>
          </ul>

          <h2 className="text-xl font-semibold">3. Bases Legais (Art. 7º LGPD)</h2>
          <p>
            A base legal aplicável depende da finalidade e da relação estabelecida. Ela pode incluir
            execução de contrato, cumprimento de obrigação legal ou regulatória, exercício regular
            de direitos, proteção da segurança e consentimento quando exigido.
          </p>

          <h2 className="text-xl font-semibold">4. Compartilhamento</h2>
          <p>
            O compartilhamento fica restrito ao necessário para operar os serviços contratados,
            cumprir obrigações legais ou proteger direitos. Os destinatários e operadores aplicáveis
            devem ser informados conforme a configuração e a contratação; não assumimos nesta página
            uma lista fixa de provedores.
          </p>

          <h2 className="text-xl font-semibold">5. Direitos do Titular (Art. 18 LGPD)</h2>
          <p>
            Você pode solicitar os direitos previstos no art. 18 da LGPD, observadas as hipóteses
            legais de retenção e as limitações aplicáveis, pelo canal{" "}
            <a
              href="mailto:suporte@dz23juridico.com.br"
              className="text-violet-700 underline decoration-1 underline-offset-4 hover:text-violet-800"
            >
              suporte@dz23juridico.com.br
            </a>
            .
          </p>

          <h2 className="text-xl font-semibold">6. Segurança</h2>
          <p>
            Adotamos medidas técnicas e administrativas compatíveis com os riscos do tratamento. Os
            controles específicos dependem do ambiente e dos serviços efetivamente habilitados; não
            apresentamos nesta página uma certificação ou configuração técnica que não tenha sido
            verificada.
          </p>

          <h2 className="text-xl font-semibold">7. Retenção</h2>
          <p>
            Os dados são mantidos pelo tempo necessário às finalidades informadas, à relação
            contratual e ao cumprimento de obrigações legais. Os prazos podem variar conforme o tipo
            de dado e a obrigação aplicável.
          </p>

          <h2 id="preferencias" className="scroll-mt-24 text-xl font-semibold">
            8. Cookies e preferências
          </h2>
          <p>
            Cookies analíticos não estão ativos nesta versão. Podemos utilizar tecnologias
            necessárias à sessão, segurança e funcionamento do serviço. Tecnologias não essenciais,
            quando utilizadas, dependem da configuração do ambiente e das escolhas aplicáveis ao
            usuário.
          </p>

          <h2 className="text-xl font-semibold">9. Contato para privacidade</h2>
          <p>
            Para questões sobre privacidade, entre em contato pelo canal de suporte:{" "}
            <a
              href="mailto:suporte@dz23juridico.com.br"
              className="text-violet-700 underline decoration-1 underline-offset-4 hover:text-violet-800"
            >
              suporte@dz23juridico.com.br
            </a>
            .
          </p>
        </section>
      </main>
    </PublicPageShell>
  );
}
