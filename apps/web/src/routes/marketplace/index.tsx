import { createFileRoute } from "@tanstack/react-router";
import { MarketplacePage } from "@/modules/marketplace/pages/MarketplacePage";

export const Route = createFileRoute("/marketplace/")({
  component: MarketplacePage,
});
