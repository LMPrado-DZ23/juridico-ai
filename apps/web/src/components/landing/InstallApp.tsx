import { useEffect, useId, useState } from "react";
import { Smartphone } from "lucide-react";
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
  useEffect(() => {
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const complete = () => {
      setInstalled(true);
      setPrompt(null);
      setHelp(false);
    };
    setInstalled(window.matchMedia?.("(display-mode: standalone)").matches ?? false);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);
  const install = async () => {
    if (!prompt) {
      setHelp((value) => !value);
      return;
    }
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      setHelp(true);
    } finally {
      setPrompt(null);
    }
  };
  if (installed) return null;
  return (
    <section
      className="border-y border-slate-200 bg-slate-50 py-12"
      aria-labelledby="install-title"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Smartphone className="mb-3 h-6 w-6 text-violet-700" aria-hidden="true" />
        <h2 id="install-title" className="text-2xl font-semibold tracking-tight text-slate-900">
          DZ23 no seu celular
        </h2>
        <p className="my-3 max-w-xl text-sm leading-6 text-slate-600">
          Instale a versão web na tela inicial para acessar a plataforma em uma janela própria. O
          acesso aos dados exige conexão.
        </p>
        <Button
          type="button"
          onClick={() => void install()}
          aria-expanded={prompt ? undefined : help}
          aria-controls={prompt ? undefined : helpId}
        >
          {prompt ? "Instalar aplicativo" : "Como instalar"}
        </Button>
        <div
          id={helpId}
          hidden={!help}
          className="mt-4 max-w-xl space-y-2 text-sm text-slate-700"
          role="status"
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
    </section>
  );
}
