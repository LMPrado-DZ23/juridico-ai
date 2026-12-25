import { createFileRoute } from "@tanstack/react-router";
import { RealEstateModule } from "@/modules/core/components/RealEstateModule";

export const Route = createFileRoute("/imobiliaria")({
  component: RealEstateModule,
});
