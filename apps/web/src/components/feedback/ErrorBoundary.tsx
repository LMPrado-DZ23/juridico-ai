import * as React from "react";
import { getLogger } from "../../services/logger/index";
import { reportLovableError } from "../../lib/lovable-error-reporting";

const logger = getLogger("ErrorBoundary");

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode | ((error: Error, reset: () => void) => React.ReactNode);
  /** Identifier for diagnostics */
  name?: string;
}

interface State {
  error: Error | null;
  info: React.ErrorInfo | null;
}

const isDev =
  (typeof import.meta !== "undefined" && import.meta.env?.DEV === true) ||
  (typeof process !== "undefined" && process.env?.NODE_ENV !== "production");

declare global {
  interface Window {
    __currentUserId?: string | null;
  }
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error, info: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ info: errorInfo });
    const diag = {
      boundary: this.props.name || "ErrorBoundary",
      message: error?.message,
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      route:
        typeof window !== "undefined"
          ? window.location.pathname + window.location.search
          : undefined,
      user: typeof window !== "undefined" ? (window.__currentUserId ?? null) : null,
      at: new Date().toISOString(),
    };

    console.error("[ErrorBoundary]", diag);
    logger.error("Boundary caught error", diag);
    reportLovableError(error, {
      boundary: this.props.name || "custom_error_boundary",
      extra: errorInfo,
    });
  }

  reset = () => {
    this.setState({ error: null, info: null });
  };

  render() {
    const { error, info } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (typeof fallback === "function") return fallback(error, this.reset);
      if (fallback) return fallback;

      const route = typeof window !== "undefined" ? window.location.pathname : "?";

      return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-destructive/5 rounded-lg border border-destructive/20 min-h-[300px]">
          <h2 className="text-lg font-semibold text-destructive">Algo deu errado</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            {error.message || "Erro desconhecido"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Rota: <code>{route}</code>
          </p>

          {isDev && (
            <details className="mt-4 text-left max-w-2xl w-full">
              <summary className="cursor-pointer text-xs font-mono text-muted-foreground">
                Stack trace (dev)
              </summary>
              <pre className="mt-2 p-3 bg-muted text-xs overflow-auto max-h-64 rounded whitespace-pre-wrap break-words">
                {error.stack}
              </pre>
              {info?.componentStack && (
                <pre className="mt-2 p-3 bg-muted text-xs overflow-auto max-h-64 rounded whitespace-pre-wrap break-words">
                  {info.componentStack}
                </pre>
              )}
            </details>
          )}

          <div className="mt-4 flex gap-2">
            <button
              onClick={this.reset}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
            >
              Tentar novamente
            </button>
            <button
              onClick={() => {
                if (typeof window !== "undefined") window.location.reload();
              }}
              className="px-4 py-2 border rounded-md text-sm hover:bg-accent"
            >
              Recarregar
            </button>
          </div>
        </div>
      );
    }

    return children;
  }
}
