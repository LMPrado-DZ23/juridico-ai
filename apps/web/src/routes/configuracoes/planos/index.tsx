import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "@/modules/finance/pages/PricingPage";

export const Route = createFileRoute("/configuracoes/planos/")({
  component: PricingPage,
});
