import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Estado RQ-14 "offline". Anunciado ao leitor de tela e sem prometer aprovação:
 * enquanto offline, nenhuma aprovação, liberação ou exportação é concluída.
 */
export function OfflineBanner() {
  const online = useOnlineStatus();

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="border-b bg-destructive/10 px-4 py-2 text-sm text-destructive"
    >
      <p className="flex items-center gap-2 font-medium">
        <WifiOff className="h-4 w-4" aria-hidden="true" />
        Você está sem conexão.
      </p>
      <p className="text-xs">
        Nenhuma aprovação, liberação ou exportação pode ser concluída offline. As ações ficam
        bloqueadas até a conexão voltar.
      </p>
    </div>
  );
}
