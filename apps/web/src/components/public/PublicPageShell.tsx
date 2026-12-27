import type { ReactNode } from "react";
import { keepPublicFocusVisible } from "@/lib/public-focus";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";
import "../../routes/public-site.css";

export function PublicPageShell({ children }: { children: ReactNode }) {
  return (
    <div
      data-site-publico
      className="min-h-screen bg-[#f7f5f1] text-[#10263a]"
      onFocusCapture={keepPublicFocusVisible}
    >
      <a
        href="#conteudo-principal"
        className="absolute left-4 top-4 z-[60] -translate-y-[200%] rounded-md bg-[#10263a] px-4 py-2 text-sm font-semibold text-white focus:translate-y-0"
      >
        Pular para o conteúdo principal
      </a>
      <PublicHeader />
      <div id="conteudo-principal" tabIndex={-1}>
        {children}
      </div>
      <PublicFooter />
    </div>
  );
}
