import { CircleHelp, Search, Wifi, WifiOff } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useId } from "react";

export type PcProgramConnection = "online" | "offline" | "unknown";

/** Recebe identidade, conectividade e funções reais do chamador, sem buscar dados ou inferir permissões. */
type HeaderProps = {
  organization: string;
  user: string;
  connection: PcProgramConnection;
  backupLabel?: string;
  onSearch?: (query: string) => void;
  profile?: ReactNode;
};

export function PcProgramHeader(props: HeaderProps | { children: ReactNode; className: string }) {
  if ("children" in props) return <header className={props.className}>{props.children}</header>;
  return <ProgramHeaderContent {...props} />;
}

function ProgramHeaderContent({
  organization,
  user,
  connection,
  backupLabel,
  onSearch,
  profile,
}: HeaderProps) {
  const searchId = useId();
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = String(form.get("consulta") ?? "").trim();
    if (query) onSearch?.(query);
    event.currentTarget.reset();
  };

  const ConnectionIcon =
    connection === "offline" ? WifiOff : connection === "online" ? Wifi : CircleHelp;
  const connectionText = {
    online: "Conexão disponível",
    offline: "Sem conexão",
    unknown: "Conexão não verificada",
  }[connection];

  return (
    <header className="flex min-h-16 flex-wrap items-center gap-3 border-b px-4 py-2 md:px-6">
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold">{organization}</p>
        <p className="break-words text-xs text-muted-foreground">{user}</p>
      </div>
      <p className="inline-flex items-center gap-2 text-sm" aria-label={connectionText}>
        <ConnectionIcon size={18} aria-hidden="true" />
        <span>{connectionText}</span>
      </p>
      {backupLabel && <p className="text-sm text-muted-foreground">{backupLabel}</p>}
      {onSearch && (
        <form role="search" onSubmit={submitSearch} className="flex min-w-0 gap-2">
          <label htmlFor={searchId} className="sr-only">
            Buscar no programa
          </label>
          <input
            id={searchId}
            name="consulta"
            type="search"
            className="min-h-11 min-w-0 rounded-md border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <button
            type="submit"
            aria-label="Pesquisar"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Search size={18} aria-hidden="true" />
          </button>
        </form>
      )}
      {profile}
    </header>
  );
}
