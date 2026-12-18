import { createFileRoute, Link } from "@tanstack/react-router";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DZ23 Jurídico.IA" },
      { name: "description", content: "Política de Privacidade do DZ23 Jurídico.IA conforme a Lei Geral de Proteção de Dados (LGPD)." },
      { property: "og:title", content: "Política de Privacidade — DZ23 Jurídico.IA" },
      { property: "og:description", content: "Como o DZ23 Jurídico.IA coleta, armazena e protege dados dos usuários e clientes, conforme a LGPD." },
      { property: "og:url", content: `${SITE_URL}/privacidade` },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacidade` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16 text-foreground">
      <Link to="/" className="text-sm text-primary hover:underline">← Voltar</Link>
      <h1 className="mt-6 text-4xl font-bold">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 29 de junho de 2026</p>

      <section className="prose prose-invert mt-8 space-y-6 text-sm leading-relaxed">
        <h2 className="text-xl font-semibold">1. Controlador de Dados</h2>
        <p>DZ23 Jurídico.IA, doravante "Plataforma", atua como controladora dos dados pessoais coletados, nos termos da Lei nº 13.709/2018 (LGPD).</p>

        <h2 className="text-xl font-semibold">2. Dados Coletados</h2>
        <ul className="list-disc pl-6">
          <li>Identificação: nome, e-mail, CPF/CNPJ, OAB.</li>
          <li>Conteúdo profissional: processos, contratos, clientes, documentos enviados.</li>
          <li>Técnicos: IP, navegador, logs de acesso e auditoria.</li>
          <li>Financeiros: dados de pagamento processados por gateway certificado (Stripe).</li>
        </ul>

        <h2 className="text-xl font-semibold">3. Bases Legais (Art. 7º LGPD)</h2>
        <p>Execução de contrato, cumprimento de obrigação legal/regulatória, legítimo interesse para segurança e prevenção a fraude, e consentimento para comunicações de marketing.</p>

        <h2 className="text-xl font-semibold">4. Compartilhamento</h2>
        <p>Dados são compartilhados apenas com operadores essenciais: Lovable Cloud (infraestrutura), Stripe (pagamentos), provedores de IA contratualmente vinculados (Lovable AI Gateway, Google, OpenAI) sob acordos de confidencialidade e DPA.</p>

        <h2 className="text-xl font-semibold">5. Direitos do Titular (Art. 18 LGPD)</h2>
        <p>Você pode solicitar, a qualquer momento, acesso, correção, anonimização, portabilidade ou eliminação de seus dados via <a href="mailto:dpo@dz23juridico.com.br" className="text-primary hover:underline">dpo@dz23juridico.com.br</a>.</p>

        <h2 className="text-xl font-semibold">6. Segurança</h2>
        <p>Adotamos criptografia em trânsito (TLS 1.3) e em repouso (AES-256), RLS multi-tenant, registros imutáveis de auditoria e backups automáticos.</p>

        <h2 className="text-xl font-semibold">7. Retenção</h2>
        <p>Dados são mantidos pelo prazo da relação contratual e por até 5 anos após o término, conforme exigências fiscais e da OAB.</p>

        <h2 className="text-xl font-semibold">8. Cookies</h2>
        <p>Utilizamos cookies essenciais (sessão e segurança) e analíticos. Você pode gerenciar a aceitação pelo banner de cookies exibido no primeiro acesso.</p>

        <h2 className="text-xl font-semibold">9. Encarregado (DPO)</h2>
        <p>Contato do Encarregado pelo Tratamento de Dados: <a href="mailto:dpo@dz23juridico.com.br" className="text-primary hover:underline">dpo@dz23juridico.com.br</a>.</p>
      </section>
    </div>
  );
}
