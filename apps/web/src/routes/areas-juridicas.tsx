import { createFileRoute } from "@tanstack/react-router";
import { LegalAreasPage } from "@/modules/legal-areas/pages/LegalAreasPage";

const SITE_URL = "https://www.dz23juridico.com.br";

export const Route = createFileRoute("/areas-juridicas")({
  head: () => ({
    meta: [
      { name: "robots", content: "index, follow" },
      { title: "Áreas jurídicas — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Catálogo multiespecialidade do DZ23 Jurídico.IA, com piloto cível, consumo e JEC e evolução planejada para todo o setor jurídico.",
      },
      { property: "og:title", content: "Áreas jurídicas — DZ23 Jurídico.IA" },
      {
        property: "og:description",
        content: "Conheça o piloto cível, consumo e JEC e a expansão planejada por área jurídica.",
      },
      { property: "og:url", content: `${SITE_URL}/areas-juridicas` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/areas-juridicas` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
            {
              "@type": "ListItem",
              position: 2,
              name: "Áreas jurídicas",
              item: `${SITE_URL}/areas-juridicas`,
            },
          ],
        }),
      },
    ],
  }),
  component: LegalAreasPage,
});
