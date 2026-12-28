import { createFileRoute } from "@tanstack/react-router";
import { TenantKeyPage } from "@/modules/ai/tenant-key/TenantKeyPage";

export const Route = createFileRoute("/configuracoes/chaves-ia")({
  head: () => ({
    meta: [
      { title: "Chaves próprias de IA — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: TenantKeyPage,
});
