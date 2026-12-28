import type { ReactNode } from "react";
import { isInProgramScope, type ProductSurface } from "@/lib/program-scope";

export function ProgramScopeBoundary({
  pathname,
  surface,
  children,
}: {
  pathname: string;
  surface: ProductSurface;
  children: ReactNode;
}) {
  if (isInProgramScope(pathname, surface)) return <>{children}</>;
  return (
    <main
      className="mx-auto max-w-2xl space-y-3 px-6 py-12"
      aria-labelledby="program-planned-title"
    >
      <h1 id="program-planned-title" className="font-serif text-3xl font-semibold">
        Em planejamento
      </h1>
      <p className="text-muted-foreground">
        Esta área ainda não está disponível no programa para PC.
      </p>
    </main>
  );
}
