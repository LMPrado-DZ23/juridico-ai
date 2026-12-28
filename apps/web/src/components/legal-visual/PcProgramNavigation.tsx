import { Link } from "@tanstack/react-router";
import { useId, type ReactNode } from "react";
import type { FileRoutesByTo } from "@/routeTree.gen";

// Destinos de menu são rotas estáticas registradas. Rotas com parâmetros exigem contexto próprio.
export type PcProgramNavigationTarget = Exclude<keyof FileRoutesByTo, `${string}$${string}`>;

export type PcProgramNavigationItem = {
  id: string;
  label: string;
  to: PcProgramNavigationTarget;
};

export type PcProgramNavigationGroup = {
  id: string;
  label: string;
  items: PcProgramNavigationItem[];
};

/** Renderiza somente itens entregues pela camada chamadora, já filtrados pela autorização existente. */
export function PcProgramNavigation(
  props:
    | { groups: PcProgramNavigationGroup[]; activePath: string }
    | { children: ReactNode; className: string; busy: boolean },
) {
  if ("children" in props) {
    return (
      <nav className={props.className} aria-label="Menu principal" aria-busy={props.busy}>
        {props.children}
      </nav>
    );
  }
  return <ProgramNavigationContent {...props} />;
}

function ProgramNavigationContent({
  groups,
  activePath,
}: {
  groups: PcProgramNavigationGroup[];
  activePath: string;
}) {
  const navigationId = useId();
  const visibleGroups = groups.filter((group) => group.items.length > 0);
  const activeItem = visibleGroups
    .flatMap((group) => group.items)
    .filter(
      (item) => activePath === item.to || (item.to !== "/" && activePath.startsWith(`${item.to}/`)),
    )
    .sort((a, b) => b.to.length - a.to.length)[0];
  return (
    <nav aria-label="Navegação do programa" className="min-w-0">
      <div className="flex min-w-0 flex-col gap-4 border-b px-2 py-2 md:border-b-0 md:border-r md:px-3">
        {visibleGroups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`${navigationId}-${group.id}`}
            className="min-w-0"
          >
            <h2
              id={`${navigationId}-${group.id}`}
              className="px-2 py-1 text-xs font-semibold text-muted-foreground"
            >
              {group.label}
            </h2>
            <ul className="flex flex-wrap gap-1 md:flex-col">
              {group.items.map((item) => {
                const active = item === activeItem;
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      activeOptions={{ exact: true }}
                      aria-current={activePath === item.to ? "page" : undefined}
                      className={`inline-flex min-h-11 min-w-11 items-center rounded-md px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${active ? "bg-accent font-semibold" : ""}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
