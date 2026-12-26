import { createFileRoute } from "@tanstack/react-router";
import WorkflowPage from "@/modules/workflow/pages/WorkflowPage";

export const Route = createFileRoute("/workflow/")({
  component: WorkflowPage,
});
