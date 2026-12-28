import type { Session } from "@supabase/supabase-js";
import { shouldOfferPasskeyOnboarding } from "@/services/auth/passkey-onboarding";
import { withSessionTimeout } from "@/services/auth/session-timeout";
import { RecoverySupportRequest } from "@/components/auth/RecoverySupportRequest";
import { PasskeyOnboarding } from "@/components/auth/PasskeyOnboarding";
import { TotpChallenge } from "@/components/auth/TotpChallenge";
import {
  passkeysEnabled,
  requiredTotpFactor,
  signInWithPasskey,
  supportsPasskeys,
} from "@/services/auth/passkeys";
import { isAuthConfigured } from "@/lib/auth-availability";
import { AuthUnavailableNotice } from "@/components/auth/AuthUnavailableNotice";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { LEGACY_SESSION_INVALIDATED, verifyLegacySession } from "@/services/auth/legacy-session";
import { takeLoginDestination } from "@/services/auth/login-destination";

export function LoginPage() {
  const [passkeySupported, setPasskeySupported] = useState(false);
  useEffect(() => {
    setPasskeySupported(supportsPasskeys());
  }, []);
  const [supportRequest, setSupportRequest] = useState(false);
  const [mfaVerified, setMfaVerified] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [onboarding, setOnboarding] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(isAuthConfigured);
  const sessionGeneration = useRef(0);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const loginNavigation = useRef<{ destination: string; started: boolean } | null>(null);
  const navigateAfterLogin = useCallback(() => {
    // A rota anterior pode permanecer montada durante a transição do roteador.
    if (window.location.pathname.replace(/\/+$/, "") !== "/auth/login") return;
    const attempt = loginNavigation.current ?? {
      destination: takeLoginDestination(),
      started: false,
    };
    loginNavigation.current = attempt;
    if (attempt.started) return;
    attempt.started = true;
    void (async () => {
      try {
        await navigateRef.current({ to: attempt.destination as never, replace: true });
      } catch {
        if (loginNavigation.current !== attempt) return;
        attempt.started = false;
        setSubmitError("Não foi possível abrir o destino. Tente entrar novamente.");
      }
    })();
  }, []);
  useEffect(() => {
    if (!isAuthConfigured) return;
    let active = true;
    const generation = sessionGeneration;
    const invalidateTicket = () => {
      ++sessionGeneration.current;
      loginNavigation.current = null;
      setLoading(false);
      setSubmitError("Não foi possível validar sua sessão. Entre novamente.");
    };
    window.addEventListener(LEGACY_SESSION_INVALIDATED, invalidateTicket);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => active && ticket === sessionGeneration.current;
    void withSessionTimeout(supabase.auth.getSession())
      .then(async ({ data, error }) => {
        if (error) {
          return;
        }
        if (!data.session) return;
        const factor = await withSessionTimeout(requiredTotpFactor());
        if (!isCurrent()) return;
        if (factor) {
          setFactorId(factor);
          return;
        }
        if (
          !(await verifyLegacySession(
            data.session.user.id,
            isCurrent,
            data.session.access_token,
          )) ||
          !isCurrent()
        )
          return;
        const offer = await shouldOfferPasskeyOnboarding(data.session);
        if (!isCurrent()) return;
        if (offer) setOnboarding(true);
        else navigateAfterLogin();
      })
      .catch(() => {
        // Uma falha de leitura ou de rede não revoga a sessão.
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
      window.removeEventListener(LEGACY_SESSION_INVALIDATED, invalidateTicket);
      ++generation.current;
    };
  }, [navigateAfterLogin]);
  const { saida } = useSearch({ from: "/auth/login" });

  async function finishSignIn(session: Session, isCurrent: () => boolean) {
    const factor = await withSessionTimeout(requiredTotpFactor());
    if (!isCurrent()) return;
    if (factor) {
      setMfaVerified(false);
      setFactorId(factor);
      return;
    }
    const verified = await verifyLegacySession(session.user.id, isCurrent, session.access_token);
    if (!isCurrent()) return;
    if (!verified) {
      setSubmitError("Não foi possível validar sua sessão. Entre novamente.");
      return;
    }
    if (await shouldOfferPasskeyOnboarding(session)) {
      if (isCurrent()) {
        setFactorId(null);
        setOnboarding(true);
      }
      return;
    }
    if (isCurrent()) {
      toast.success("Bem-vindo de volta!");
      navigateAfterLogin();
    }
  }

  async function handlePasskey() {
    if (loading || checkingSession || !passkeysEnabled || !supportsPasskeys()) return;
    setLoading(true);
    setSubmitError(null);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => ticket === sessionGeneration.current;
    try {
      await finishSignIn(await signInWithPasskey(), isCurrent);
    } catch {
      if (isCurrent())
        setSubmitError("Não foi possível entrar com a passkey. Tente novamente ou use sua senha.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }

  async function finishMfa() {
    setMfaVerified(true);
    setLoading(true);
    setSubmitError(null);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => ticket === sessionGeneration.current;
    try {
      const { data, error } = await withSessionTimeout(supabase.auth.getSession());
      if (error || !data.session) throw new Error("Sessão indisponível");
      await finishSignIn(data.session, isCurrent);
    } catch {
      if (isCurrent()) setSubmitError("Não foi possível concluir o acesso. Tente novamente.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthConfigured || checkingSession || loading) return;
    setLoading(true);
    setSubmitError(null);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => ticket === sessionGeneration.current;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (!isCurrent()) return;

      if (error) {
        const message = "Não foi possível entrar. Confira seus dados e tente novamente.";
        setSubmitError(message);
        return;
      }

      if (!data.session) {
        setSubmitError("Não foi possível validar sua sessão. Entre novamente.");
        return;
      }
      await finishSignIn(data.session, isCurrent);
    } catch {
      const message = "O serviço de autenticação está indisponível. Tente novamente em instantes.";
      if (isCurrent()) setSubmitError(message);
    } finally {
      if (isCurrent()) setLoading(false);
    }
  };

  if (factorId || onboarding)
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader>
            <img
              src="/dz23-brand.svg"
              alt="DZ23 Jurídico.IA"
              className="mb-3 h-auto w-[210px] max-w-full object-contain"
            />
            <h1 className="text-2xl font-semibold">
              {factorId ? "Confirmar acesso" : "Configure sua passkey"}
            </h1>
          </CardHeader>
          <CardContent className="space-y-4">
            {factorId && supportRequest ? (
              <RecoverySupportRequest onBack={() => setSupportRequest(false)} />
            ) : factorId ? (
              <>
                {mfaVerified ? (
                  <>
                    <Button disabled={loading} onClick={() => void finishMfa()}>
                      Tentar concluir acesso novamente
                    </Button>
                    <Button
                      variant="outline"
                      disabled={loading}
                      onClick={() => {
                        setFactorId(null);
                        setMfaVerified(false);
                        setSubmitError(null);
                        void supabase.auth.signOut({ scope: "local" });
                      }}
                    >
                      Encerrar sessão
                    </Button>
                  </>
                ) : (
                  <TotpChallenge
                    allowFactorSelection
                    factorId={factorId}
                    onVerified={() => void finishMfa()}
                    onCancel={() => {
                      setFactorId(null);
                      setMfaVerified(false);
                      void supabase.auth.signOut({ scope: "local" });
                    }}
                  />
                )}
                {!mfaVerified && (
                  <Button type="button" variant="outline" onClick={() => setSupportRequest(true)}>
                    Solicitar recuperação ao suporte
                  </Button>
                )}
              </>
            ) : (
              <PasskeyOnboarding onComplete={navigateAfterLogin} />
            )}
            {submitError && <p role="alert">{submitError}</p>}
          </CardContent>
        </Card>
      </main>
    );

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-2 text-left">
          <img
            src="/dz23-brand.svg"
            alt="DZ23 Jurídico.IA"
            className="mb-3 h-auto w-[210px] max-w-full object-contain object-left"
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
            {passkeysEnabled && passkeySupported && (
              <Button
                className="w-full h-11"
                type="button"
                variant="outline"
                disabled={checkingSession || loading}
                onClick={() => void handlePasskey()}
              >
                Entrar com chave de acesso
              </Button>
            )}
            <Button
              className="w-full h-11"
              type="button"
              variant="outline"
              disabled
              aria-describedby="google-unavailable"
            >
              Continuar com Google
            </Button>
            <p id="google-unavailable" className="text-sm text-muted-foreground">
              O acesso Google estará disponível quando o serviço OIDC estiver configurado.
            </p>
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
              disabled={!isAuthConfigured || checkingSession || loading}
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  <LogIn aria-hidden="true" className="mr-2 h-4 w-4" />
                  Entrar com senha
                </>
              )}
            </Button>
            <p className="text-sm text-muted-foreground">
              Em computador compartilhado, prefira senha e verificação em duas etapas. O segundo
              fator será solicitado se estiver configurado.
            </p>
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
