import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, FolderOpen, FileText, ClipboardList, X, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ProcessFormDialog } from "@/modules/legal-process/components/ProcessFormDialog";

// Somente nesta instância da aplicação. O plano proíbe dados pessoais em
// armazenamento persistente do navegador. Nenhuma identidade é gravada no disco.
const completedScopes = new Set<string>();

interface Step {
  icon: typeof Sparkles;
  title: string;
  description: string;
  cta: string;
  to: string;
}
const STEPS: Step[] = [
  {
    icon: Sparkles,
    title: "Bem-vindo ao DZ23 Jurídico.IA",
    description: "Em 4 passos, conheça o cadastro de processos e saiba como acessar os autos e o inventário.",
    cta: "Ir para processos",
    to: "/processos",
  },
  {
    icon: FolderOpen,
    title: "Crie seu primeiro processo",
    description: "Abra o formulário de novo processo. Após salvar, localize o processo na lista para abrir a ficha.",
    cta: "Ir para processos",
    to: "/processos",
  },
  {
    icon: FileText,
    title: "Envie os autos",
    description: "Se o cadastro foi salvo, localize o processo na lista, abra a ficha e use a opção de envio de documentos, se disponível para sua conta. Se cancelou, você pode cadastrar pela lista.",
    cta: "Ir para processos",
    to: "/processos",
  },
  {
    icon: ClipboardList,
    title: "Consulte o inventário",
    description: "Na ficha, abra a aba Inventário para conferir os arquivos, as páginas e as pendências informadas pelo serviço. O envio de autos é feito na ficha.",
    cta: "Ir para processos",
    to: "/processos",
  },
];

export function OnboardingTour() {
  const { loading, isAuthenticated, hasProfileError, user, profile, permissions, isAdmin } = useAuth();
  if (loading || !isAuthenticated || hasProfileError || !user?.id ||
      !profile?.company_id || profile.id !== user.id) return null;
  const scope = JSON.stringify([user.id, profile.company_id]);
  return <ScopedTour key={scope} scope={scope} canCreate={isAdmin || permissions.includes("process.create")} />;
}

function ScopedTour({ scope, canCreate }: { scope: string; canCreate: boolean }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [creating, setCreating] = useState(false);
  const showCreate = creating && canCreate;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (completedScopes.has(scope)) return;
    const timer = window.setTimeout(() => setOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, [scope]);

  useLayoutEffect(() => {
    if (!open || showCreate) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement;
    dialog.showModal();
    closeRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open, showCreate]);

  useEffect(() => {
    if (!canCreate) setCreating(false);
  }, [canCreate]);

  const close = () => {
    completedScopes.add(scope);
    setOpen(false);
  };

  if (!open) return null;
  if (showCreate) {
    return <ProcessFormDialog open onOpenChange={(next) => {
      if (!next) {
        setCreating(false);
        setStep(2);
      }
    }} />;
  }
  const current = STEPS[step]!;
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="onboarding-tour-title"
      aria-describedby="onboarding-tour-description"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.preventDefault(); close(); return; }
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"));
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl backdrop:bg-background/80 sm:p-8"
    >
      <div className="relative">
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Fechar tour"
          className="absolute right-0 top-0 rounded-md p-2 text-muted-foreground hover:bg-accent focus-visible:outline-2"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
        <div aria-hidden="true" className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-7" />
        </div>
        <h2 id="onboarding-tour-title" className="mt-5 text-2xl font-bold">{current.title}</h2>
        <p id="onboarding-tour-description" className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === 1 && !canCreate
            ? "Sua conta não tem permissão para criar processos. Consulte o responsável pelo cadastro no escritório."
            : current.description}
        </p>
        <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">Passo {step + 1} de {STEPS.length}</p>
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={close} className="min-h-11 text-sm font-medium text-muted-foreground focus-visible:outline-2">
            Pular tour
          </button>
          <button
            type="button"
            onClick={() => {
              if (step === 1 && canCreate) {
                setCreating(true);
              } else if (isLast) {
                close();
                void navigate({ to: current.to });
              } else {
                setStep(step + 1);
              }
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2"
          >
            {step === 1 && canCreate ? "Criar processo" : isLast ? current.cta : "Próximo"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
