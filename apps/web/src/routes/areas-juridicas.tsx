import { createFileRoute } from "@tanstack/react-router";
import { LegalAreasPage } from "@/modules/legal-areas/pages/LegalAreasPage";

const SITE_URL = "https://dz23juridico.com.br";

export const Route = createFileRoute("/areas-juridicas")({
  head: () => ({
    meta: [
      { title: "Áreas jurídicas — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Catálogo multiespecialidade do DZ23 Jurídico.IA, com piloto cível, consumo e JEC e evolução planejada para todo o setor jurídico.",
      },
      { property: "og:url", content: `${SITE_URL}/areas-juridicas` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/areas-juridicas` }],
  }),
  component: LegalAreasPage,
});
