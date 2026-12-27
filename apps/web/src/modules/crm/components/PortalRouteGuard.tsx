import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { rememberLoginDestination } from "@/services/auth/login-destination";

export function PortalRouteGuard({ children }: { children: ReactNode }) {
  const { loading, isAuthenticated, verificationUnavailable } = useAuth();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!loading && !isAuthenticated) headingRef.current?.focus();
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <section className="space-y-6" aria-labelledby="portal-session-title" role="status">
        <h1
          ref={headingRef}
          id="portal-session-title"
          className="text-2xl font-semibold"
          tabIndex={-1}
        >
          Validando sua sessão
        </h1>
        <p className="text-muted-foreground">
          Confirmando sua identidade antes de consultar o Portal…
        </p>
      </section>
    );
  }

  if (!isAuthenticated) {
    if (verificationUnavailable) {
      return (
        <Alert role="alert">
          <AlertTitle>Não foi possível confirmar sua sessão</AlertTitle>
          <AlertDescription>
            Verifique sua conexão. A confirmação será tentada quando a conexão retornar.
          </AlertDescription>
        </Alert>
      );
    }
    return (
      <section className="space-y-6" aria-labelledby="portal-session-title">
        <Alert role="alert">
          <LockKeyhole className="h-4 w-4" aria-hidden="true" />
          <AlertTitle ref={headingRef} id="portal-session-title" tabIndex={-1}>
            Sessão necessária
          </AlertTitle>
          <AlertDescription>
            Entre novamente para consultar os dados vinculados à sua identidade.
            <Link
              className="ml-1 font-medium underline underline-offset-4"
              to="/auth/login"
              onClick={() => rememberLoginDestination(window.location.pathname)}
            >
              Ir para o login
            </Link>
          </AlertDescription>
        </Alert>
      </section>
    );
  }

  return <>{children}</>;
}
