import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { hasRequiredPermission } from "@/lib/permission-access";
import { isInProgramScope, type ProductSurface } from "@/lib/program-scope";

export function AuthenticatedProgramScopeBoundary(props: {
  pathname: string;
  surface: ProductSurface;
  children: ReactNode;
}) {
  const { profile, permissions, isAdmin, loading, hasProfileError } = useAuth();
  return (
    <ProgramScopeBoundary
      {...props}
      isPortal={profile?.role?.name === "CLIENTE_PORTAL"}
      canOpenProfile={
        !loading && !hasProfileError && hasRequiredPermission(permissions, isAdmin, "settings.view")
      }
    />
  );
}

export function ProgramScopeBoundary({
  pathname,
  surface,
  children,
  isPortal = false,
  canOpenProfile = false,
}: {
  pathname: string;
  surface: ProductSurface;
  children: ReactNode;
  isPortal?: boolean;
  canOpenProfile?: boolean;
}) {
  if (isInProgramScope(pathname, surface)) return <>{children}</>;
  return (
    <div className="mx-auto max-w-2xl space-y-3 px-6 py-12">
      <h1 id="program-planned-title" className="font-serif text-3xl font-semibold">
        Em planejamento
      </h1>
      <p className="text-muted-foreground">
        {isPortal
          ? "Esta área do portal do cliente ainda não está disponível no programa para PC."
          : "Esta área ainda não está disponível no programa para PC."}
      </p>
      <Link
        to={isPortal ? (canOpenProfile ? "/perfil" : "/privacidade") : "/dashboard"}
        className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {isPortal
          ? canOpenProfile
            ? "Ir para meu perfil"
            : "Consultar privacidade do portal"
          : "Ir para o centro de trabalho"}
      </Link>
    </div>
  );
}
