import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";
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

const areas = ["Cível", "Consumo", "JEC", "Outra"] as const;
const tamanhos = ["Individual", "2 a 10 pessoas", "Mais de 10 pessoas"] as const;
const texto = (label: string) =>
  z
    .string()
    .trim()
    .min(2, `Informe ${label} com pelo menos 2 caracteres.`)
    .max(160, `Use até 160 caracteres em ${label}.`)
    .refine((value) => !/\p{Cc}/u.test(value), "Remova caracteres de controle.");
const PilotFormSchema = z.object({
  nome: texto("o nome"),
  escritorio: texto("o escritório"),
  email: z.string().trim().max(160, "Use até 160 caracteres.").email("Informe um e-mail válido."),
  area: z.enum(areas),
  tamanho: z.enum(tamanhos),
  consentimento: z.literal(true),
});
type Field = keyof z.infer<typeof PilotFormSchema>;
type Errors = Partial<Record<Field, string>>;
const fields: Field[] = ["nome", "escritorio", "email", "area", "tamanho", "consentimento"];

function Page() {
  const [prepared, setPrepared] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (attempt) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);
  function validateCurrent() {
    const form = formRef.current;
    if (!form) return null;
    const data = new FormData(form);
    const parsed = PilotFormSchema.safeParse({
      nome: data.get("nome"),
      escritorio: data.get("escritorio"),
      email: data.get("email"),
      area: data.get("area"),
      tamanho: data.get("tamanho"),
      consentimento: data.get("consentimento") === "on",
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        const messages: Errors = {
          area: "Selecione uma área.",
          tamanho: "Selecione o tamanho.",
          consentimento: "Confirme o compartilhamento para continuar.",
        };
        if (fields.includes(field) && !next[field]) next[field] = messages[field] ?? issue.message;
      }
      setErrors(next);
      setAttempt((n) => n + 1);
      setPrepared(null);
      return null;
    }
    setErrors({});
    return parsed.data;
  }
  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = validateCurrent();
    setPrepared(current ? whatsappPilotUrl(current) : null);
  }
  function handleChange(event: ChangeEvent<HTMLFormElement>) {
    setPrepared(null);
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    const name = fields.find((field) => field === target.name);
    if (!name) return;
    setErrors((previous) => {
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }
  function fieldA11y(field: Field) {
    return {
      "aria-invalid": !!errors[field],
      "aria-describedby": errors[field] ? `pilot-${field}-error` : undefined,
    };
  }
  function fieldError(field: Field) {
    return errors[field] ? (
      <span id={`pilot-${field}-error`} className="text-sm text-red-700">
        {errors[field]}
      </span>
    ) : null;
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
          <form
            ref={formRef}
            noValidate
            onSubmit={prepareMessage}
            onChange={handleChange}
            className="mt-5"
          >
            <div role="alert">
              {Object.keys(errors).length ? "Confira os campos indicados antes de continuar." : ""}
            </div>
            <fieldset disabled={!hydrated} className="grid gap-4 sm:grid-cols-2">
              <legend className="sr-only">Dados para atendimento pelo WhatsApp</legend>
              {(
                [
                  ["Nome", "text", "nome"],
                  ["Escritório", "text", "escritorio"],
                  ["E-mail profissional", "email", "email"],
                ] as const
              ).map(([label, type, name]) => (
                <div key={label} className="grid gap-2 text-sm font-semibold">
                  <label htmlFor={`pilot-${name}`}>{label}</label>
                  <input
                    id={`pilot-${name}`}
                    type={type}
                    name={name}
                    {...fieldA11y(name)}
                    required
                    maxLength={160}
                    pattern={type === "text" ? ".*\\S.*" : undefined}
                    className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                  />
                  {fieldError(name)}
                </div>
              ))}
              <div className="grid gap-2 text-sm font-semibold">
                <label htmlFor="pilot-area">Área de atuação</label>
                <select
                  id="pilot-area"
                  name="area"
                  {...fieldA11y("area")}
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
                {fieldError("area")}
              </div>
              <div className="grid gap-2 text-sm font-semibold">
                <label htmlFor="pilot-tamanho">Tamanho do escritório</label>
                <select
                  id="pilot-tamanho"
                  name="tamanho"
                  {...fieldA11y("tamanho")}
                  required
                  defaultValue=""
                  className="min-h-11 rounded-md border border-slate-400 bg-white px-3 font-normal"
                >
                  <option value="">Selecione</option>
                  <option>Individual</option>
                  <option>2 a 10 pessoas</option>
                  <option>Mais de 10 pessoas</option>
                </select>
                {fieldError("tamanho")}
              </div>
              <p className="text-sm text-slate-600 sm:col-span-2">
                Consulte a{" "}
                <Link to="/privacidade" className="underline">
                  Política de Privacidade
                </Link>{" "}
                antes de compartilhar dados. Ao abrir o WhatsApp, os campos serão incluídos na
                mensagem de atendimento.
              </p>
              <div className="sm:col-span-2">
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    name="consentimento"
                    {...fieldA11y("consentimento")}
                    required
                    className="mt-1 h-5 w-5 shrink-0"
                  />
                  <span>
                    Li a Política de Privacidade e concordo em compartilhar estes dados com o
                    atendimento pelo WhatsApp.
                  </span>
                </label>
                {fieldError("consentimento")}
              </div>
              <button
                type="submit"
                className="min-h-11 rounded-md bg-[#10263a] px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Preparar mensagem
              </button>
              <p role="status" aria-live="polite" className="text-sm text-slate-600">
                {prepared ? "Mensagem preparada. Revise os dados no WhatsApp antes de enviar." : ""}
              </p>
              {prepared && (
                <a
                  href={prepared}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => {
                    const current = validateCurrent();
                    if (!current) {
                      event.preventDefault();
                      return;
                    }
                    event.currentTarget.href = whatsappPilotUrl(current);
                  }}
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
