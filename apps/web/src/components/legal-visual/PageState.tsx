import { AlertTriangle, Ban, Clock, FileQuestion, WifiOff, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type PageStateKind =
  "loading" | "empty" | "error" | "offline" | "forbidden" | "expired" | "partial";
const icons = {
  loading: Clock,
  empty: FileQuestion,
  error: AlertTriangle,
  offline: WifiOff,
  forbidden: Ban,
  expired: Clock,
  partial: AlertTriangle,
} satisfies Record<PageStateKind, typeof Clock>;

/** O texto e a ação pertencem à tela, que conhece o que continua disponível. */
export function PageState({
  kind,
  title,
  children,
  action,
}: {
  kind: PageStateKind;
  title: string;
  children?: ReactNode;
  action?: { label: string; run: () => void; icon?: LucideIcon };
}) {
  const Icon = icons[kind];
  const ActionIcon = action?.icon;
  const urgent = kind === "error" || kind === "expired";
  return (
    <div className="space-y-2 rounded-md border p-4 text-foreground">
      <div role={urgent ? "alert" : "status"} className="space-y-2">
        <div className="flex items-center gap-2 font-semibold">
          <Icon size={20} aria-hidden="true" />
          {title}
        </div>
        {children && <div className="text-sm">{children}</div>}
      </div>
      {action && (
        <button
          type="button"
          onClick={action.run}
          className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {ActionIcon && <ActionIcon size={16} aria-hidden="true" />}
          {action.label}
        </button>
      )}
    </div>
  );
}
