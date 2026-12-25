import { createFileRoute } from "@tanstack/react-router";
import { KnowledgeBasePage } from "@/modules/knowledge-base/pages/KnowledgeBasePage";

export const Route = createFileRoute("/biblioteca-juridica/")({
  component: KnowledgeBasePage,
});
