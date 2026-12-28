import { shouldOfferPasskeyOnboarding } from "@/services/auth/passkey-onboarding";
import { withSessionTimeout } from "@/services/auth/session-timeout";
import { PasskeyOnboarding } from "@/components/auth/PasskeyOnboarding";
import { requiredTotpFactor } from "@/services/auth/passkeys";
import { isAuthConfigured } from "@/lib/auth-availability";
import { AuthUnavailableNotice } from "@/components/auth/AuthUnavailableNotice";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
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
import { AlertCircle, UserPlus, Loader2, Eye, EyeOff } from "lucide-react";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { LEGACY_SESSION_INVALIDATED, verifyLegacySession } from "@/services/auth/legacy-session";

export function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [checkingSession, setCheckingSession] = useState(isAuthConfigured);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [onboarding, setOnboarding] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const confirmRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const sessionGeneration = useRef(0);

  const search = useSearch({ from: "/auth/register" }) as { token?: string };
  const token = search.token;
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
    void withSessionTimeout(supabase.auth.getSession())
      .then(async ({ data, error }) => {
        if (error) {
          return;
        }
        if (data.session && (await withSessionTimeout(requiredTotpFactor()))) {
          if (isCurrent()) void navigate({ to: "/auth/login" });
          return;
        }
        if (
          data.session &&
          (await verifyLegacySession(data.session.user.id, isCurrent, data.session.access_token)) &&
          isCurrent()
        ) {
          if (await shouldOfferPasskeyOnboarding(data.session)) {
            if (isCurrent()) setOnboarding(true);
          } else if (isCurrent()) void navigate({ to: "/dashboard" });
        }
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
  }, [navigate]);

  useEffect(() => {
    if (passwordError) confirmRef.current?.focus();
  }, [passwordError]);

  useEffect(() => {
    if (token || awaitingConfirmation) resultHeadingRef.current?.focus();
  }, [token, awaitingConfirmation]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convites exigem validação e consumo transacional no servidor.
    if (token || !isAuthConfigured || checkingSession || loading) return;
    setSubmitError(null);

    if (password !== confirmPassword) {
      setPasswordError(true);
      confirmRef.current?.focus();
      return;
    }

    setPasswordError(false);
    setLoading(true);
    const ticket = ++sessionGeneration.current;
    const isCurrent = () => ticket === sessionGeneration.current;

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) {
        setSubmitError("Não foi possível criar a conta. Confira os dados e tente novamente.");
        return;
      }

      if (!data.session) {
        setAwaitingConfirmation(true);
        return;
      }
      if (
        !(await verifyLegacySession(data.session.user.id, isCurrent, data.session.access_token)) ||
        !isCurrent()
      ) {
        setSubmitError("Não foi possível validar sua sessão. Entre novamente.");
        return;
      }
      toast.success("Conta criada!");
      if (await withSessionTimeout(requiredTotpFactor())) {
        if (isCurrent()) void navigate({ to: "/auth/login" });
        return;
      }
      const offer = await shouldOfferPasskeyOnboarding(data.session);
      if (!isCurrent()) return;
      if (offer) {
        setOnboarding(true);
        return;
      }
      void navigate({ to: "/dashboard" });
    } catch {
      if (isCurrent()) setSubmitError("O serviço de cadastro está indisponível. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (onboarding)
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-12">
        <img
          src="/dz23-brand.svg"
          alt="DZ23 Jurídico.IA"
          className="h-auto w-[210px] max-w-full object-contain"
        />
        <h1 className="text-2xl font-semibold">Configure sua passkey</h1>
        <PasskeyOnboarding onComplete={() => void navigate({ to: "/dashboard" })} />
      </main>
    );

  if (token || awaitingConfirmation) {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-12">
        <img
          src="/dz23-brand.svg"
          alt="DZ23 Jurídico.IA"
          className="h-auto w-[210px] max-w-full object-contain"
        />
        <h1 ref={resultHeadingRef} tabIndex={-1} className="text-2xl font-semibold">
          {token ? "Convite indisponível" : "Confirme seu e-mail"}
        </h1>
        <p role="status">
          {token
            ? "Este convite ainda não pode ser validado e consumido pelo serviço autorizado. Entre em contato com o responsável pelo escritório."
            : "Enviamos as instruções de confirmação para seu e-mail. Após confirmar, volte para entrar."}
        </p>
        <Link to="/auth/login" className="text-primary underline">
          Ir para o login
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1 text-center">
          <img
            src="/dz23-brand.svg"
            alt="DZ23 Jurídico.IA"
            className="mx-auto mb-3 h-auto w-[210px] max-w-full object-contain object-left"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Criar conta</h1>
          <CardDescription>Comece sua jornada jurídica agora.</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            {!isAuthConfigured && <AuthUnavailableNotice />}
            {checkingSession && <p role="status">Verificando sua sessão…</p>}
            {loading && (
              <p role="status" className="sr-only">
                Criando sua conta…
              </p>
            )}
            {submitError && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" className="h-4 w-4" />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                autoComplete="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  autoComplete="new-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setPasswordError(false);
                  }}
                  className="pr-12"
                />
                <button
                  type="button"
                  aria-label="Mostrar senha"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  ref={confirmRef}
                  autoComplete="new-password"
                  aria-invalid={passwordError}
                  aria-describedby={passwordError ? "password-error" : undefined}
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordError(false);
                  }}
                  className="pr-12"
                />
                <button
                  type="button"
                  aria-label="Mostrar confirmação de senha"
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p id="password-error" role="alert" className="text-sm text-destructive">
                  As senhas não coincidem.
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              className="h-11 w-full font-medium"
              type="submit"
              aria-busy={loading}
              disabled={!isAuthConfigured || checkingSession || loading}
            >
              {loading ? (
                <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus aria-hidden="true" className="mr-2 h-4 w-4" />
              )}
              Criar Minha Conta
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Já tem conta?{" "}
              <Link to="/auth/login" className="text-primary font-bold hover:underline">
                Entrar
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
