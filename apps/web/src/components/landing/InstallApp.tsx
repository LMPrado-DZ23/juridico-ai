import { useEffect, useId, useRef, useState } from "react";
import { ClipboardCheck, FolderOpen, Smartphone, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallApp() {
  const helpId = useId();
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    setReady(true);
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const complete = () => {
      setInstalled(true);
      setPrompt(null);
      setHelp(false);
    };
    const mode = window.matchMedia?.("(display-mode: standalone)");
    const syncMode = () => {
      const standalone =
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      setInstalled(standalone || (mode?.matches ?? false));
    };
    syncMode();
    mode?.addEventListener?.("change", syncMode);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
      mode?.removeEventListener?.("change", syncMode);
    };
  }, []);
  const install = async () => {
    if (pending.current) return;
    if (!prompt) {
      setHelp((value) => !value);
      return;
    }
    pending.current = true;
    setInstalling(true);
    setMessage("Aguardando a confirmação do navegador.");
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setMessage(
        choice.outcome === "accepted"
          ? "Pedido de instalação enviado ao navegador."
          : "Instalação cancelada. Você pode tentar novamente quando o navegador oferecer a opção.",
      );
    } catch {
      setHelp(true);
      setMessage("Não foi possível abrir a instalação. Consulte as instruções abaixo.");
    } finally {
      setPrompt(null);
      setInstalling(false);
      pending.current = false;
    }
  };
  if (installed) return null;
  return (
    <section
      className="border-y border-[#d9dee5] bg-[#f7f5f1] py-12 text-[#10263a] sm:py-16"
      aria-labelledby="install-title"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 md:grid-cols-[1fr_0.8fr] lg:px-8">
        <div>
          <Smartphone className="mb-3 h-6 w-6 text-[#205784]" aria-hidden="true" />
          <h2 id="install-title" className="font-serif text-3xl font-semibold tracking-tight">
            DZ23 no seu celular
          </h2>
          <p className="my-3 max-w-xl text-base leading-7 text-slate-700">
            Instale a versão web na tela inicial para acessar a plataforma em uma janela própria. O
            acesso aos dados exige conexão.
          </p>
          <Button
            type="button"
            disabled={!ready}
            aria-disabled={installing}
            className="min-h-11 bg-[#10263a] text-white hover:bg-[#173b59]"
            onClick={() => void install()}
            aria-expanded={prompt ? undefined : help}
            aria-controls={prompt ? undefined : helpId}
          >
            {installing
              ? "Aguardando instalação…"
              : prompt
                ? "Instalar aplicativo"
                : "Como instalar"}
          </Button>
          <p role="status" className="mt-2 text-sm text-slate-700">
            {message}
          </p>
          <div
            id={helpId}
            hidden={!help}
            className="mt-4 max-w-xl space-y-2 text-sm text-slate-700"
            role="region"
            aria-label="Instruções de instalação"
          >
            <p>
              No iPhone ou iPad, abra no Safari, toque em Compartilhar e em Adicionar à Tela de
              Início.
            </p>
            <p>
              No Android ou computador, procure Instalar aplicativo no menu do navegador. A opção
              depende do navegador e da conexão segura.
            </p>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-sm text-center">
          <figcaption className="mb-3 text-sm font-semibold text-slate-600">
            Prévia ilustrativa · celular
          </figcaption>
          <div
            aria-hidden="true"
            className="mx-auto w-full max-w-[250px] rounded-[2.4rem] border-[6px] border-[#10263a] bg-[#10263a] p-1 text-left shadow-lg"
          >
            <div className="overflow-hidden rounded-[1.9rem] bg-[#f5f7fa]">
              <div className="bg-[#10263a] px-4 pb-4 pt-3 text-white">
                <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-slate-500" />
                <p className="text-xs font-semibold">DZ23 Jurídico.IA</p>
                <p className="mt-3 font-serif text-xl font-semibold">Casos</p>
              </div>
              <div className="space-y-2 px-3 py-4">
                {[
                  ["Caso demonstrativo 001", "Em revisão"],
                  ["Caso demonstrativo 002", "Documentos"],
                ].map(([title, state]) => (
                  <div key={title} className="rounded-lg border border-[#d9dee5] bg-white p-3">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="mt-1 text-xs text-slate-600">{state}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1 border-t border-[#d9dee5] bg-white px-2 py-3 text-center text-[10px] font-medium">
                {(
                  [
                    [FolderOpen, "Casos"],
                    [ClipboardCheck, "Aprovações"],
                    [UserRound, "Perfil"],
                  ] as const
                ).map(([Icon, label]) => (
                  <span key={label} className="grid justify-items-center gap-1">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
