import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  CalendarDays,
  FileText,
  Fingerprint,
  Smartphone,
  WifiOff,
} from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function MobileAccessSection() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setShowGuide(false);
      setStatus("O DZ23 foi adicionado à tela inicial.");
    };
    setInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        ("standalone" in window.navigator &&
          Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)),
    );
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installEvent) {
      setShowGuide((value) => !value);
      return;
    }
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setStatus("Pedido de instalação enviado ao navegador.");
    else setStatus("Instalação cancelada. Você pode tentar novamente pelo menu do navegador.");
    setInstallEvent(null);
  }

  return (
    <section id="acesso-mobile" className="overflow-hidden bg-[#f7f5f1] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1fr_.8fr] lg:gap-20 lg:px-8">
        <div className="max-w-xl">
          <img
            src="/dz23-juridico-logo-320.webp"
            width="320"
            height="101"
            alt="DZ23 Jurídico.IA"
            className="mb-8 h-9 w-auto max-w-[190px] object-contain object-left"
          />
          <p className="text-xs font-bold uppercase tracking-[.18em] text-violet-700">
            A plataforma no celular
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.04] tracking-tight text-[#10263a] sm:text-5xl">
            DZ23 no seu celular.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
            A interface web se adapta ao celular. Adicione o site à tela inicial para abrir em uma
            experiência dedicada, conforme os recursos do seu navegador.
          </p>
          <ul className="mt-7 grid gap-x-6 gap-y-4 text-sm text-[#25384d] sm:grid-cols-2">
            <li className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" /> Navegação
              adaptada à tela
            </li>
            <li className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" /> Acesso às áreas do
              produto
            </li>
            <li className="flex items-start gap-3">
              <Fingerprint className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" /> Sessão e acesso
              conforme configuração
            </li>
            <li className="flex items-start gap-3">
              <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" /> Operações reais
              dependem do backend
            </li>
          </ul>
          <button
            type="button"
            onClick={install}
            disabled={installed}
            className="mt-8 inline-flex min-h-14 items-center gap-3 bg-[#111827] px-6 text-left text-white shadow-lg transition hover:bg-[#1f2937] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-80"
          >
            <ArrowDownToLine aria-hidden="true" className="h-5 w-5" />
            <span>
              <span className="block text-xs text-slate-300">
                {installed
                  ? "Já está instalado"
                  : installEvent
                    ? "Instalação disponível"
                    : "Instale pelo navegador"}
              </span>
              <span className="block font-semibold">
                {installed ? "DZ23 na tela inicial" : "Adicionar à tela inicial"}
              </span>
            </span>
          </button>
          {showGuide && !installed && (
            <div
              className="mt-4 max-w-lg border border-[#d9dee5] bg-white p-4 text-sm leading-6 text-slate-700"
              role="status"
            >
              <strong>Como instalar:</strong> no iPhone, abra o menu Compartilhar e escolha
              “Adicionar à Tela de Início”. No Android, abra o menu do navegador e selecione
              “Instalar app” ou “Adicionar à tela inicial”. A opção depende do navegador.
            </div>
          )}
          {status && (
            <p className="mt-3 text-sm text-slate-600" role="status">
              {status}
            </p>
          )}
          <div
            className="mt-5 grid max-w-lg gap-3 sm:grid-cols-2"
            role="group"
            aria-label="Disponibilidade nas lojas"
          >
            {[
              ["Android", "Google Play · não publicado"],
              ["iPhone", "App Store · não publicado"],
            ].map(([device, store]) => (
              <div
                key={device}
                className="flex min-h-[68px] items-center gap-3 border border-[#c9c9cc] px-4 py-3 text-[#25384d]"
              >
                <Smartphone aria-hidden="true" className="h-5 w-5 shrink-0" />
                <span>
                  <span className="block text-xs text-slate-600">{device}</span>
                  <span className="block text-sm font-semibold">{store}</span>
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-lg text-xs leading-5 text-[#415166]">
            Não há aplicativos DZ23 publicados na Google Play ou App Store. A instalação é feita
            pelo navegador quando disponível.
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[370px]">
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full bg-violet-200/50 blur-3xl"
          />
          <div className="relative rounded-[3rem] border-[9px] border-[#c9c9cc] bg-white p-2 shadow-[0_28px_65px_-24px_rgba(15,23,42,.4)]">
            <div className="overflow-hidden rounded-[2.25rem] bg-[#071827] text-white">
              <div className="flex h-12 items-center justify-between border-b border-white/10 px-4 text-[11px]">
                <span className="font-semibold">DZ23 Jurídico.IA</span>
                <span className="text-violet-200">Sofia IA</span>
              </div>
              <div className="min-h-[440px] px-4 pb-5 pt-6">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-violet-300">
                  Espaço de trabalho
                </p>
                <h3 className="mt-2 text-xl font-semibold">Seu trabalho jurídico</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Interface responsiva · prévia do produto
                </p>
                <div className="mt-6 grid gap-3">
                  {[
                    [FileText, "Autos e documentos", "Organização de arquivos"],
                    [CalendarDays, "Prazos e agenda", "Visão de compromissos"],
                    [Fingerprint, "Acesso e governança", "Controles por perfil"],
                  ].map(([Icon, title, description]) => {
                    const ItemIcon = Icon as typeof FileText;
                    return (
                      <div
                        key={title as string}
                        className="flex items-center gap-3 border border-white/10 bg-white/[.045] p-3"
                      >
                        <span className="grid h-9 w-9 place-items-center bg-violet-300/10 text-violet-200">
                          <ItemIcon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold">{title as string}</span>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {description as string}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 border-l-2 border-violet-300 pl-3 text-[10px] leading-4 text-slate-300">
                  As telas são navegáveis. Dados e operações reais serão habilitados após a
                  integração e homologação do backend.
                </div>
                <div className="mt-6 border-t border-white/10 pt-4 text-center text-[10px] text-slate-300">
                  Prévia ilustrativa da interface mobile
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
