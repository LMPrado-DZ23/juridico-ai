import * as React from "react";
import { getLogger } from "../../services/logger/index";
import { reportLovableError } from "../../lib/lovable-error-reporting";

const logger = getLogger("ErrorBoundary");

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode | ((error: Error, reset: () => void) => React.ReactNode);
  name?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // O nome fornecido pelo componente e os detalhes do erro podem conter dados sensíveis.
    logger.error("Boundary caught error");
    reportLovableError(error, { boundary: "custom_error_boundary" });
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (typeof fallback === "function") {
        const safeError = new Error("Algo deu errado.");
        delete safeError.stack;
        return fallback(safeError, this.reset);
      }
      if (fallback) return fallback;

      return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-destructive/5 rounded-lg border border-destructive/20 min-h-[300px]">
          <h2 className="text-lg font-semibold text-destructive">Algo deu errado</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">
            Não foi possível carregar esta parte da página.
          </p>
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
