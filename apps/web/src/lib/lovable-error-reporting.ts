type LovableErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

type LovableEvents = {
  captureException?: (
    error: unknown,
    context?: Record<string, unknown>,
    options?: LovableErrorOptions,
  ) => void;
};

declare global {
  interface Window {
    __lovableEvents?: LovableEvents;
  }
}

export function reportLovableError(_error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  // Apenas valores constantes entram na telemetria. Nunca serializar o erro ou o contexto recebido.
  let boundary = "custom_error_boundary";
  try {
    const candidate = context.boundary;
    if (candidate === "tanstack_root_error_component") boundary = candidate;
    window.__lovableEvents?.captureException?.(
      "Application boundary error",
      { source: "react_error_boundary", boundary },
      { mechanism: "react_error_boundary", handled: false, severity: "error" },
    );
  } catch {
    // Falhas de telemetria não devem interromper o fallback.
  }
}
