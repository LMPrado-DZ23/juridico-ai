import { Link, useRouterState } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { SUPPORT_EMAIL, whatsappContactUrl } from "@/lib/public-contact";
import { CookiePreferencesButton } from "@/components/legal/CookieBanner";

export function PublicFooter() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <footer className="border-t border-slate-300 bg-[#071827] text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:grid-cols-2 lg:px-8">
        <div>
          <img
            src="/dz23-brand-dark.svg"
            alt="DZ23 Jurídico.IA"
            width={800}
            height={253}
            className="h-12 w-auto max-w-[200px] object-contain"
          />
          <p className="mt-3 text-sm">Projeto em implantação · © 2026 DZ23 Jurídico.IA</p>
        </div>
        <nav aria-label="Informações públicas" className="flex flex-wrap items-start gap-x-5">
          <CookiePreferencesButton />
          {(
            [
              ["/privacidade", "Privacidade"],
              ["/termos", "Termos"],
              ["/ajuda", "Ajuda"],
              ["/precos", "Preços"],
            ] as const
          ).map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              {label}
            </Link>
          ))}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Privacidade%20%E2%80%94%20DZ23%20Jur%C3%ADdico.IA`}
            className="inline-flex min-h-11 items-center text-sm underline hover:no-underline"
          >
            Canal do titular
          </a>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            aria-label="Enviar e-mail ao suporte"
            title="E-mail de suporte"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-500 text-slate-200 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <Mail size={20} aria-hidden="true" />
          </a>
          <a
            href={whatsappContactUrl(pathname)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp de contato (abre em nova aba)"
            title="WhatsApp de contato"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-500 text-slate-200 transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.5 11.8a8.5 8.5 0 0 1-12.8 7.3L3 20.4l1.3-4.6a8.5 8.5 0 1 1 16.2-4Z" />
              <path d="m8.2 7.5 1.4-.2 1.2 2.6-.9 1.1a7.3 7.3 0 0 0 3.2 3.1l1.1-.9 2.5 1.2-.2 1.4c-.1.7-.8 1.1-1.5 1-3.7-.5-7.5-4.1-7.9-7.8-.1-.7.4-1.4 1.1-1.5Z" />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  );
}
