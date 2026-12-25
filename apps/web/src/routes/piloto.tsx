import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PublicPageShell } from "@/components/public/PublicPageShell";
import { whatsappPilotUrl } from "@/lib/public-contact";

export const Route = createFileRoute("/piloto")({
  head: () => ({
    meta: [
      { title: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "Conheça o piloto e prepare uma solicitação de atendimento pelo WhatsApp.",
      },
      { property: "og:title", content: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Conheça o piloto e prepare uma solicitação de atendimento pelo WhatsApp.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/piloto" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/piloto" }],
  }),
  component: Page,
});

function Page() {
  const [messageUrl, setMessageUrl] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    if (!["nome", "escritorio", "email", "area", "tamanho"].every((name) => value(name))) return;
    if (value("consentimento") !== "on") return;
    setMessageUrl(
      whatsappPilotUrl({
        nome: value("nome"),
        escritorio: value("escritorio"),
        email: value("email"),
        area: value("area"),
        tamanho: value("tamanho"),
      }),
    );
  }
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-5 py-12 lg:py-20">
        <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
          Acesso ao piloto
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          O piloto está em implantação. Você pode solicitar atendimento pelo WhatsApp.
        </p>
        <section className="mt-8 rounded-lg border border-slate-300 bg-white p-6">
          <h2 className="text-xl font-semibold">Informações do escritório</h2>
          <p className="mt-2 text-sm text-slate-600">
            Prepare uma mensagem para atendimento pelo WhatsApp. O site não armazena os campos. Você
            poderá revisar a mensagem antes de enviá-la.
          </p>
          <form onSubmit={prepareMessage} onChange={() => setMessageUrl(null)} className="mt-5">
            <fieldset disabled={!hydrated} className="grid gap-4 sm:grid-cols-2">
              <legend className="sr-only">Dados para atendimento pelo WhatsApp</legend>
              {(
                [
                  ["Nome", "text", "nome"],
                  ["Escritório", "text", "escritorio"],
                  ["E-mail profissional", "email", "email"],
                ] as const
              ).map(([label, type, name]) => (
                <label key={label} className="grid gap-2 text-sm font-semibold">
                  {label}
                  <input
                    type={type}
                    name={name}
                    required
                    maxLength={160}
                    pattern={type === "text" ? ".*\\S.*" : undefined}
                    className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                  />
                </label>
              ))}
              <label className="grid gap-2 text-sm font-semibold">
                Área de atuação
                <select
                  name="area"
                  required
                  defaultValue=""
                  className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                >
                  <option value="">Selecione</option>
                  <option>Cível</option>
                  <option>Consumo</option>
                  <option>JEC</option>
                  <option>Outra</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                Tamanho do escritório
                <select
                  name="tamanho"
                  required
                  defaultValue=""
                  className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                >
                  <option value="">Selecione</option>
                  <option>Individual</option>
                  <option>2 a 10 pessoas</option>
                  <option>Mais de 10 pessoas</option>
                </select>
              </label>
              <p className="text-sm text-slate-600 sm:col-span-2">
                Consulte a{" "}
                <Link to="/privacidade" className="underline">
                  Política de Privacidade
                </Link>{" "}
                antes de compartilhar dados. Ao abrir o WhatsApp, os campos serão incluídos na
                mensagem de atendimento.
              </p>
              <label className="flex items-start gap-3 text-sm text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  name="consentimento"
                  required
                  className="mt-1 h-5 w-5 shrink-0"
                />
                <span>
                  Li a Política de Privacidade e concordo em compartilhar estes dados com o
                  atendimento pelo WhatsApp.
                </span>
              </label>
              <button
                type="submit"
                className="min-h-11 rounded-md bg-[#10263a] px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Preparar mensagem
              </button>
              <p role="status" aria-live="polite" className="text-sm text-slate-600">
                {messageUrl
                  ? "Mensagem preparada. Revise os dados no WhatsApp antes de enviar."
                  : ""}
              </p>
              {messageUrl && (
                <a
                  href={messageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-[#10263a] underline"
                >
                  Abrir WhatsApp para revisar e enviar
                </a>
              )}
            </fieldset>
          </form>
          {!hydrated && (
            <p role="status" className="mt-3 text-sm text-slate-600">
              Carregando formulário…
            </p>
          )}
        </section>
      </main>
    </PublicPageShell>
  );
}
