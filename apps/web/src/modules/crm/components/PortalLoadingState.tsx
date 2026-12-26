import type { PropsWithChildren } from "react";

interface PortalLoadingStateProps extends PropsWithChildren {
  label: string;
}

export function PortalLoadingState({ label, children }: PortalLoadingStateProps) {
  return (
    <section className="space-y-6" aria-busy="true" aria-label={label}>
      <p className="sr-only" role="status">
        {label}
      </p>
      {children}
    </section>
  );
}
