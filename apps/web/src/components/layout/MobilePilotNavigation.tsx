import { Link } from "@tanstack/react-router";
import { Bell, Gavel, ShieldCheck, User } from "lucide-react";
import { cn } from "../../lib/utils";

const destinations = [
  { label: "Processos", path: "/processos", icon: Gavel, permission: "process.view" },
  { label: "Aprovações", path: "/aprovacoes", icon: ShieldCheck, permission: "draft.view" },
  { label: "Notificações", path: "/notificacoes", icon: Bell },
  { label: "Perfil", path: "/perfil", icon: User, permission: "settings.view" },
] as const;

export function mobilePilotDestinations(
  permissions: string[],
  isAdmin: boolean,
  permissionsReady: boolean,
) {
  return destinations.filter(
    (item) =>
      permissionsReady &&
      (!("permission" in item) || isAdmin || permissions.includes(item.permission)),
  );
}

export function MobilePilotNavigation({
  pathname,
  permissions,
  isAdmin,
  permissionsReady,
}: {
  pathname: string;
  permissions: string[];
  isAdmin: boolean;
  permissionsReady: boolean;
}) {
  const items = mobilePilotDestinations(permissions, isAdmin, permissionsReady);
  return (
    <nav
      aria-label="Navegação rápida do piloto"
      className="shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex justify-around">
        {items.map(({ label, path, icon: Icon }) => {
          const active = pathname === path || pathname.startsWith(path + "/");
          return (
            <Link
              key={path}
              to={path as never}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-14 min-w-11 flex-1 flex-col items-center justify-center gap-1 px-1 text-xs focus-visible:outline-2 focus-visible:outline-primary",
                active ? "font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
