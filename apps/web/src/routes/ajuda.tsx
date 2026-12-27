import { createFileRoute } from "@tanstack/react-router";
import { HelpPage } from "@/components/public/HelpPage";
import { helpSearchHead, validateHelpSearch } from "@/lib/help-search-route";

export const Route = createFileRoute("/ajuda")({
  validateSearch: validateHelpSearch,
  head: ({ match }) => helpSearchHead(match.search.q !== undefined),
  component: AjudaRoute,
});

function AjudaRoute() {
  const search = Route.useSearch();
  return <HelpPage search={search} />;
}
