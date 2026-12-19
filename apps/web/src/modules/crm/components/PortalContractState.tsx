import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PORTAL_CONTRACT_UNAVAILABLE_MESSAGE } from "../hooks/use-portal";

export function PortalContractState() {
  return (
    <Alert role="status" aria-live="polite">
      <AlertCircle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>Portal temporariamente indisponível</AlertTitle>
      <AlertDescription>{PORTAL_CONTRACT_UNAVAILABLE_MESSAGE}</AlertDescription>
    </Alert>
  );
}
