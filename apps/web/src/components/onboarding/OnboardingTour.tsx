import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, MessageSquare, FileSignature, CreditCard, X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "dz23_onboarding_done_v1";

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
    description:
      "Sua plataforma enterprise de IA jurídica. Em 4 passos rápidos você conhece o essencial.",
    cta: "Começar",
    to: "/dashboard",
  },
  {
    icon: MessageSquare,
    title: "Sofia IA — sua assistente jurídica",
    description:
      "Pergunte sobre legislação, jurisprudência, gere peças e analise contratos com fundamentação legal automática.",
    cta: "Conhecer a Sofia",
    to: "/ia",
  },
  {
    icon: FileSignature,
    title: "Contratos & Assinaturas",
    description:
      "Crie contratos a partir de modelos, edite e envie para assinatura eletrônica com trilha de auditoria.",
    cta: "Ver contratos",
    to: "/contratos",
  },
  {
    icon: CreditCard,
    title: "Escolha seu plano",
    description:
      "Você começa no plano Free. Faça upgrade quando precisar de mais clientes, processos e tokens de IA.",
    cta: "Ver planos",
    to: "/configuracoes/planos",
  },
];

export function OnboardingTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        const t = window.setTimeout(() => setOpen(true), 600);
        return () => window.clearTimeout(t);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const close = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  if (!open) return null;

  const current = STEPS[step]!;
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-2xl">
        <button
          onClick={close}
          aria-label="Fechar tour"
          className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-7" />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-foreground">{current.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{current.description}</p>

        <div className="mt-6 flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            onClick={close}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Pular tour
          </button>
          <button
            onClick={() => {
              if (isLast) {
                close();
                navigate({ to: current.to });
              } else {
                setStep(step + 1);
              }
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {isLast ? current.cta : "Próximo"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
