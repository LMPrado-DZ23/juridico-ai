import { AlertTriangle } from "lucide-react";

interface Props {
  integration?: string;
}

export function IntegrationDisabledBanner({ integration }: Props) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-lg border border-amber-300/60 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0" />
      <div className="space-y-1">
        <p className="font-semibold">
          {integration ? `Integração ${integration} em configuração` : "Integração em configuração"}
        </p>
        <p className="text-sm opacity-90">
          Esta integração está em fase final de configuração e será liberada em breve. As ações de
          sincronização estão temporariamente indisponíveis.
        </p>
      </div>
    </div>
  );
}

export const INTEGRATION_DISABLED_MESSAGE =
  "Esta integração está em fase final de configuração e será liberada em breve.";

export class IntegrationDisabledError extends Error {
  constructor(integration: string) {
    super(`[${integration}] ${INTEGRATION_DISABLED_MESSAGE}`);
    this.name = "IntegrationDisabledError";
  }
}
