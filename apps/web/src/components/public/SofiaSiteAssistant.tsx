import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, X } from "lucide-react";

const quickQuestions = [
  "O que posso conhecer no site?",
  "Como funciona a demonstração?",
  "Como pedir acesso ao piloto?",
];
const answers = [
  "Você pode explorar as telas de autos, evidências, debate multi-IA, minutas e governança. As prévias identificadas como sintéticas não usam processos reais.",
  "A demonstração apresenta a interface e os fluxos com dados sintéticos. Pesquisa jurídica validada, processamento de autos reais e conexões externas aguardam integração e homologação do backend.",
  "Na página do piloto você encontra o formulário para registrar interesse. O envio depende da disponibilidade do serviço indicado ali.",
];

function answerFor(question: string) {
  const text = question.toLocaleLowerCase("pt-BR");
  if (/demonstra|demo|sint[eé]tic|real/.test(text)) return answers[1] ?? answers[0]!;
  if (/piloto|acesso|participar/.test(text)) return answers[2] ?? answers[0]!;
  if (/pre[çc]o|valor|plano/.test(text))
    return "Consulte a página de preços para ver o estado atual. O projeto não anuncia preços sem confirmação.";
  if (/sofia|ia|intelig[eê]ncia/.test(text))
    return "Sou a Sofia, assistente de orientação deste site. Posso explicar as páginas e os fluxos demonstrativos; esta ajuda é local e não consulta um modelo de IA nem processos.";
  if (/privacidade|dado|lgpd/.test(text))
    return "A página de Privacidade explica as informações publicadas sobre dados e contato. Para solicitações de privacidade, use o canal indicado nela.";
  if (/ajuda|site|conhecer|plataforma|funciona/.test(text))
    return answers[0] ?? "Consulte a Central de Ajuda.";
  return "Ainda não tenho uma resposta confiável para essa pergunta. Consulte a Central de Ajuda ou fale com a equipe pelo canal apresentado na página do piloto.";
}

export function SofiaSiteAssistant() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function submit(value = question) {
    if (!value.trim()) return;
    setQuestion(value);
    setReply(answerFor(value));
  }

  return (
    <div className="fixed bottom-4 right-4 z-[70] sm:bottom-6 sm:right-6">
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Ajuda do site com Sofia"
          className="mb-3 flex max-h-[min(78vh,620px)] w-[min(390px,calc(100vw-2rem))] flex-col border border-[#d9dee5] bg-white shadow-[0_24px_70px_-25px_rgba(7,24,39,.55)]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#071827] p-4 text-white">
            <div className="flex items-center gap-3">
              <img
                src="/sofia/sofia-explicando.webp"
                alt=""
                className="h-12 w-12 rounded-full bg-white object-cover object-top"
              />
              <div>
                <h2 className="font-semibold">Sofia</h2>
                <p className="text-xs text-slate-300">Orientação do site · ajuda local</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Fechar ajuda"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="grid h-10 w-10 place-items-center hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="overflow-y-auto p-4">
            <p className="text-xs leading-5 text-slate-600">
              Posso orientar você pelas páginas e explicar o que está disponível. Não envio
              mensagens a uma IA nem acesso processos.
            </p>
            <div className="mt-4 grid gap-2">
              {quickQuestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => submit(item)}
                  className="min-h-10 border border-slate-200 px-3 py-2 text-left text-xs font-medium text-[#10263a] hover:border-violet-400 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
                >
                  {item}
                </button>
              ))}
            </div>
            {reply && (
              <div className="mt-4 space-y-3" aria-live="polite">
                <p className="border-l-2 border-violet-500 bg-[#f7f5f1] p-3 text-sm leading-6 text-[#25384d]">
                  {reply}
                </p>
                <nav aria-label="Páginas relacionadas" className="flex flex-wrap gap-2">
                  <a
                    href="/ajuda"
                    className="inline-flex min-h-9 items-center gap-1 border border-slate-200 px-3 text-xs font-semibold text-[#10263a]"
                  >
                    Central de ajuda <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href="/piloto"
                    className="inline-flex min-h-9 items-center gap-1 border border-slate-200 px-3 text-xs font-semibold text-[#10263a]"
                  >
                    Página do piloto <ArrowUpRight className="h-3 w-3" />
                  </a>
                </nav>
              </div>
            )}
          </div>
          <form
            className="flex gap-2 border-t border-slate-200 p-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <label className="sr-only" htmlFor="sofia-site-question">
              Pergunte sobre o site
            </label>
            <input
              id="sofia-site-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Pergunte sobre o site"
              className="min-h-11 min-w-0 flex-1 border border-slate-300 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            />
            <button
              type="submit"
              className="min-h-11 bg-[#10263a] px-4 text-sm font-semibold text-white hover:bg-[#173b59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-label={open ? "Fechar ajuda da Sofia" : "Abrir ajuda da Sofia"}
        onClick={() => setOpen((value) => !value)}
        className="group flex min-h-14 items-center gap-2 rounded-full border border-violet-200 bg-[#071827] py-1.5 pl-1.5 pr-1.5 text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#102b43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 md:pr-4"
      >
        <img
          src="/sofia/sofia-acenando.webp"
          alt=""
          className="h-11 w-11 rounded-full bg-white object-cover object-top"
        />
        {open ? (
          <X aria-hidden="true" className="h-4 w-4" />
        ) : (
          <>
            <MessageCircle aria-hidden="true" className="hidden h-4 w-4 md:block" />
            <span className="hidden text-sm font-semibold md:block">Ajuda da Sofia</span>
          </>
        )}
      </button>
    </div>
  );
}
