import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const STORAGE_KEY = "dz23_cookie_consent_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      /* SSR/safari private */
    }
  }, []);

  const decide = (value: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="cookie-banner pointer-events-none relative mx-2 my-4 max-w-3xl rounded-lg border border-border bg-card p-2 sm:mx-auto sm:p-4"
    >
      <div className="pointer-events-none flex flex-wrap items-center justify-between gap-2 sm:flex-row sm:gap-4">
        <p className="basis-36 flex-1 text-xs leading-4 text-foreground/90 sm:max-w-xl sm:text-sm sm:leading-5">
          <span>Só cookies essenciais.</span>{" "}
          <Link
            to="/privacidade"
            className="pointer-events-auto text-primary underline underline-offset-2"
          >
            Privacidade
          </Link>
          .
        </p>
        <div className="grid w-fit shrink-0 grid-cols-2 gap-2 sm:flex">
          <button
            onClick={() => decide("rejected")}
            className="pointer-events-auto min-h-11 min-w-[72px] rounded-md border border-border bg-background px-2 py-2 text-xs font-semibold text-foreground hover:bg-accent sm:min-w-0 sm:px-3 sm:text-sm"
          >
            Rejeitar
          </button>
          <button
            onClick={() => decide("accepted")}
            className="pointer-events-auto min-h-11 min-w-[72px] rounded-md bg-primary px-2 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 sm:min-w-0 sm:px-3 sm:text-sm"
          >
            Aceitar
          </button>
        </div>
      </div>
    </aside>
  );
}
