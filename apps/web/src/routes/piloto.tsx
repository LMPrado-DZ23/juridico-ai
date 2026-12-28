import { createFileRoute } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

const SITE_URL = "https://www.dz23juridico.com.br";
export const Route = createFileRoute("/piloto")({
  head: () => ({
    meta: [
      { title: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "Consulte as condições de disponibilidade do piloto DZ23 Jurídico.IA.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Consulte as condições de disponibilidade do piloto DZ23 Jurídico.IA.",
      },
      { property: "og:url", content: `${SITE_URL}/piloto` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        name: "twitter:description",
        content: "Consulte as condições de disponibilidade do piloto DZ23 Jurídico.IA.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/piloto` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Acesso ao piloto — DZ23 Jurídico.IA",
          description: "Consulte as condições de disponibilidade do piloto DZ23 Jurídico.IA.",
          url: `${SITE_URL}/piloto`,
          inLanguage: "pt-BR",
        }),
      },
    ],
  }),
  component: PilotoPage,
});

function PilotoPage() {
  return (
    <PublicPageShell>
      <main className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-20">
        <section>
          <p className="text-xs font-bold uppercase tracking-[.14em] text-blue-700">
            Acesso ao piloto
          </p>
          <h1 className="dz-display-title mt-3 font-semibold text-[#10263a]">
            Vamos entender seu contexto.
          </h1>
          <p className="mt-5 max-w-xl leading-7 text-slate-600">
            O piloto está em implantação. O formulário está preparado para validação visual, mas o
            recebimento de solicitações ainda não foi homologado.
          </p>
          <p className="mt-5 border-l-2 border-slate-300 pl-4 text-sm leading-6 text-slate-600">
            Enquanto o envio não estiver disponível, os campos permanecem somente nesta tela. Nada
            será transmitido, salvo ou encaminhado.
          </p>
        </section>
        <form className="border border-slate-300 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold text-[#10263a]">Informações do escritório</h2>
          <p className="mt-2 text-sm text-slate-600">
            Preencher não envia uma solicitação neste momento.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Nome
              <input
                required
                name="nome"
                autoComplete="name"
                className="min-h-11 border border-slate-400 px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Escritório
              <input
                required
                name="escritorio"
                autoComplete="organization"
                className="min-h-11 border border-slate-400 px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              E-mail profissional
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                className="min-h-11 border border-slate-400 px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Área de atuação
              <select
                required
                name="area"
                defaultValue=""
                className="min-h-11 border border-slate-400 bg-white px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <option value="" disabled>
                  Selecione
                </option>
                <option>Cível</option>
                <option>Consumo e JEC</option>
                <option>Outra</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
              Tamanho da equipe
              <select
                required
                name="equipe"
                defaultValue=""
                className="min-h-11 border border-slate-400 bg-white px-3 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <option value="" disabled>
                  Selecione
                </option>
                <option>1 pessoa</option>
                <option>2–5 pessoas</option>
                <option>6–20 pessoas</option>
                <option>Mais de 20 pessoas</option>
              </select>
            </label>
            <label className="flex items-start gap-3 text-sm leading-6 text-slate-700 sm:col-span-2">
              <input
                required
                type="checkbox"
                name="consentimento"
                className="mt-1 h-4 w-4 accent-violet-700"
              />
              <span>
                Li a{" "}
                <a className="underline underline-offset-2" href="/privacidade">
                  Política de Privacidade
                </a>{" "}
                e entendo que, no estado atual, meus dados não serão enviados.
              </span>
            </label>
          </div>
          <button
            type="button"
            disabled
            className="mt-6 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center bg-slate-300 px-5 font-semibold text-slate-700"
          >
            Envio indisponível
          </button>
          <p
            role="note"
            className="mt-4 border-l-2 border-amber-700 bg-amber-50 p-3 text-sm leading-6 text-amber-950"
          >
            Indisponível até homologação da integração. Nenhum dado será enviado ou armazenado.
          </p>
        </form>
      </main>
    </PublicPageShell>
  );
}
