import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicPageShell } from "@/components/public/PublicPageShell";

export const Route = createFileRoute("/piloto")({
  head: () => ({
    meta: [
      { title: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        name: "description",
        content: "O piloto está em implantação. O envio de solicitações ainda não está homologado.",
      },
      { property: "og:title", content: "Acesso ao piloto — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "O piloto está em implantação. O envio de solicitações ainda não está homologado.",
      },
      { property: "og:url", content: "https://dz23juridico.com.br/piloto" },
    ],
    links: [{ rel: "canonical", href: "https://dz23juridico.com.br/piloto" }],
  }),
  component: Page,
});

function Page() {
  return (
    <PublicPageShell>
      <main className="mx-auto max-w-3xl px-5 py-12 lg:py-20">
        <h1 className="font-serif text-[clamp(2.5rem,4vw,4rem)] font-semibold leading-tight">
          Acesso ao piloto
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          O piloto está em implantação. O envio de solicitações ainda não está homologado.
        </p>
        <section className="mt-8 rounded-lg border border-slate-300 bg-white p-6">
          <h2 className="text-xl font-semibold">Informações do escritório</h2>
          <p className="mt-2 text-sm text-slate-600">
            Prévia do formulário. Os campos não são enviados nem armazenados.
          </p>
          <form
            onSubmit={(event) => event.preventDefault()}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            {(
              [
                ["Nome", "text"],
                ["Escritório", "text"],
                ["E-mail profissional", "email"],
              ] as const
            ).map(([label, type]) => (
              <label key={label} className="grid gap-2 text-sm font-semibold">
                {label}
                <input
                  type={type}
                  className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                />
              </label>
            ))}
            <label className="grid gap-2 text-sm font-semibold">
              Área de atuação
              <select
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
              antes de compartilhar dados. O envio estará disponível após homologação.
            </p>
            <button
              type="button"
              disabled
              className="min-h-11 rounded-md bg-slate-200 px-4 font-semibold text-slate-700"
            >
              Envio indisponível
            </button>
          </form>
        </section>
      </main>
    </PublicPageShell>
  );
}
