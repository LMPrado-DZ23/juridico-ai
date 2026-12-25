import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/pages/auth/LoginPage";

export const Route = createFileRoute("/auth/login")({
  validateSearch: (search: Record<string, unknown>): { saida?: "local" } =>
    search.saida === "local" ? { saida: "local" } : {},
  head: () => ({
    meta: [
      { title: "Entrar — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Acesse sua conta DZ23 Jurídico.IA para gerenciar processos, contratos e a Sofia IA.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});
