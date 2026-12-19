import { createFileRoute } from "@tanstack/react-router";
import { SignaturesListPage } from "@/modules/signatures/pages/SignaturesListPage";

export const Route = createFileRoute("/assinaturas/")({
  component: SignaturesListPage,
});
