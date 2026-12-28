import { isAuthConfigured } from "@/lib/auth-availability";
import { AuthUnavailableNotice } from "@/components/auth/AuthUnavailableNotice";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../../integrations/supabase/client";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "../../components/ui/card";
import { toast } from "sonner";
import { LogIn, Mail, Lock, Loader2, Eye, EyeOff } from "lucide-react";
import { googleOAuth } from "@/integrations/google";
import { GoogleIntegrationError } from "@/integrations/google/google-errors";
import {
  invalidateLegacySession,
  LEGACY_SESSION_INVALIDATED,
  verifyLegacySession,
} from "@/services/auth/legacy-session";

export const Route = createFileRoute("/auth/login")({
  validateSearch: (search: Record<string, unknown>): { saida?: "local" } =>
    search.saida === "local" ? { saida: "local" } : {},
  head: () => ({
    meta: [
      { title: "Entrar — DZ23 Jurídico.IA" },
      {
        name: "description",
        content:
          "Acesse sua conta DZ23 Jurídico.IA para gerenciar processos, contratos e a Sofia IA.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(isAuthConfigured);
  const sessionGeneration = useRef(0);
  const navigate = useNavigate();
  useEffect(() => {
    if (!isAuthConfigured) return;
    let active = true;
    const generation = sessionGeneration;
    const invalidateTicket = () => {
      ++sessionGeneration.current;
    };
    window.addEventListener(LEGACY_SESSION_INVALIDATED, invalidateTicket);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => active && ticket === sessionGeneration.current;
    void supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (error) {
          if (isCurrent()) invalidateLegacySession();
          return;
        }
        if (
          data.session &&
          (await verifyLegacySession(data.session.user.id, isCurrent, data.session.access_token)) &&
          isCurrent()
        ) {
          void navigate({ to: "/dashboard" });
        }
      })
      .catch(() => {
        if (isCurrent()) invalidateLegacySession();
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
      window.removeEventListener(LEGACY_SESSION_INVALIDATED, invalidateTicket);
      ++generation.current;
    };
  }, [navigate]);
  const { saida } = useSearch({ from: "/auth/login" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthConfigured || checkingSession || loading || googleLoading) return;
    setLoading(true);
    setSubmitError(null);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => ticket === sessionGeneration.current;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const message = "Não foi possível entrar. Confira seus dados e tente novamente.";
        setSubmitError(message);
        return;
      }

      if (
        !data.session ||
        !(await verifyLegacySession(data.session.user.id, isCurrent, data.session.access_token)) ||
        !isCurrent()
      ) {
        setSubmitError("Não foi possível validar sua sessão. Entre novamente.");
        return;
      }
      toast.success("Bem-vindo de volta!");
      navigate({ to: "/dashboard" });
    } catch {
      const message = "O serviço de autenticação está indisponível. Tente novamente em instantes.";
      setSubmitError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setGoogleError(null);
    try {
      await googleOAuth.startLogin();
    } catch (error) {
      if (error instanceof GoogleIntegrationError && error.kind === "cancelado") {
        setGoogleError("A autorização Google foi cancelada.");
      } else if (error instanceof GoogleIntegrationError && error.kind === "sem_permissao") {
        setGoogleError("Sua conta não tem permissão para iniciar a autorização Google.");
      } else {
        setGoogleError("Não foi possível iniciar a autorização Google. Tente novamente.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-2 text-left">
          <img
            src="/dz23-juridico-logo.webp"
            alt="DZ23 Jurídico.IA"
            className="mb-3 h-12 w-auto max-w-[210px] object-contain object-left"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Entrar</h1>
          <CardDescription>Acesse sua conta DZ23 Jurídico.IA</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            {checkingSession && <p role="status">Verificando sua sessão…</p>}
            {loading && (
              <p role="status" className="sr-only">
                Entrando na sua conta…
              </p>
            )}
            {googleLoading && (
              <p role="status" className="sr-only">
                Abrindo autorização Google…
              </p>
            )}
            {!isAuthConfigured && <AuthUnavailableNotice />}
            {saida && (
              <p role="status">
                Sessão encerrada neste dispositivo. Não foi possível confirmar a revogação no
                servidor.
              </p>
            )}
            {submitError ? (
              <p
                role="alert"
                className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {submitError}
              </p>
            ) : null}
            {googleError ? (
              <p
                role="alert"
                className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
              >
                {googleError}
              </p>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"
                />
                <Input
                  id="email"
                  autoComplete="username"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link to="/auth/forgot-password" className="text-xs text-primary hover:underline">
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="absolute left-3 top-3 h-4 w-4 text-muted-foreground"
                />
                <Input
                  id="password"
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
                  aria-label="Mostrar senha"
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              className="w-full h-11"
              type="button"
              variant="outline"
              disabled={!isAuthConfigured || checkingSession || loading || googleLoading}
              onClick={() => void handleGoogleLogin()}
            >
              {googleLoading ? (
                <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {googleLoading ? "Abrindo autorização Google…" : "Continuar com Google"}
            </Button>
            <div
              className="flex items-center gap-3 text-xs text-muted-foreground"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-border" />
              <span>ou use e-mail e senha</span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button
              className="w-full font-bold h-11"
              type="submit"
              aria-busy={loading}
              disabled={!isAuthConfigured || checkingSession || loading || googleLoading}
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  <LogIn aria-hidden="true" className="mr-2 h-4 w-4" />
                  Acessar Sistema
                </>
              )}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Ainda não tem conta?{" "}
              <Link to="/auth/register" className="text-primary font-bold hover:underline">
                Criar conta grátis
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
