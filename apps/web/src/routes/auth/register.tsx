import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/pages/auth/RegisterPage";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Criar acesso — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),

  component: RegisterPage,
});
