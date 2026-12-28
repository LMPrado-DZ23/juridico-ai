import { createFileRoute } from "@tanstack/react-router";
import { HelpPage } from "@/components/public/HelpPage";
import { ProgramHelp } from "@/modules/help/ProgramHelp";
import { resolveProductSurface } from "@/lib/program-scope";
import { helpSearchHead, validateHelpSearch } from "@/lib/help-search-route";

export const Route = createFileRoute("/ajuda")({
  validateSearch: validateHelpSearch,
  head: ({ match }) => helpSearchHead(match.search.q !== undefined),
  component: AjudaRoute,
});

function AjudaRoute() {
  const search = Route.useSearch();
  return resolveProductSurface(import.meta.env.VITE_PRODUCT_SURFACE) === "pc" ? (
    <ProgramHelp />
  ) : (
    <HelpPage search={search} />
  );
}
