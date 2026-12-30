import { createFileRoute, Link, useSearch, redirect } from "@tanstack/react-router";
import { useState, useEffect } from "react";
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
import { AuthUnavailableNotice } from "@/components/auth/AuthUnavailableNotice";
import { authServiceAvailable } from "@/lib/auth-availability";

type InviteData = { email: string; expires_at: string | null };

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Criar acesso — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async () => {
    if (!authServiceAvailable) return;
    const { supabase } = await import("../../integrations/supabase/client");
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isValidatingToken, setIsValidatingToken] = useState(false);
  const [inviteData] = useState<InviteData | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const search = useSearch({ from: "/auth/register" }) as { token?: string };
  const token = search.token;

  useEffect(() => {
    if (!token) return;
    setIsValidatingToken(false);
    setTokenError(
      "Convites estão temporariamente indisponíveis até existir validação e consumo transacional pelo serviço autorizado.",
    );
  }, [token]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (token) {
      setTokenError(
        "Não é possível concluir um convite sem o contrato server-side de identidade e membership.",
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      const { supabase } = await import("../../integrations/supabase/client");
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) {
        toast.error(signUpError.message);
        setLoading(false);
        return;
      }

      toast.success("Conta criada!");

      window.location.href = "/dashboard";
    } catch (err) {
      toast.error("Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  if (isValidatingToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1 text-center">
          <img
            src="/dz23-juridico-logo.webp"
            srcSet="/dz23-juridico-logo-160.webp 160w, /dz23-juridico-logo-320.webp 320w, /dz23-juridico-logo-480.webp 480w, /dz23-juridico-logo.webp 800w"
            sizes="180px"
            width={800}
            height={253}
            alt="DZ23 Jurídico.IA"
            className="mx-auto mb-3 h-14 w-auto max-w-[210px] object-left object-contain"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Criar conta</h1>
          <CardDescription>
            {inviteData
              ? "Você foi convidado para o escritório."
              : "Comece sua jornada jurídica agora."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            <AuthUnavailableNotice />
            {tokenError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{tokenError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                disabled={!authServiceAvailable}
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                disabled={!authServiceAvailable}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={!!inviteData}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  disabled={!authServiceAvailable}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  disabled={!authServiceAvailable}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  disabled={!authServiceAvailable}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  disabled={!authServiceAvailable}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              className="h-11 w-full font-medium"
              type="submit"
              disabled={!authServiceAvailable || loading}
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              {inviteData ? "Aceitar Convite" : "Criar Minha Conta"}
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
    </div>
  );
}
