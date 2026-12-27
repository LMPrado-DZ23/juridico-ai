import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/modules/settings/pages/SettingsPage";

export const Route = createFileRoute("/configuracoes/")({
  head: () => ({
    meta: [
      { title: "Configurações — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});
