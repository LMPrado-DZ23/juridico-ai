import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "../../integrations/supabase/client";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";
import { toast } from "sonner";
import { LogIn, Mail, Lock, Loader2, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/auth/login")({
  beforeLoad: async () => {
    console.log("[Route /auth/login] beforeLoad checking session...");
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      console.log("[Route /auth/login] User already logged in, redirecting to dashboard...");
      throw redirect({ to: '/dashboard' });
    }
  },
  head: () => ({
    meta: [
      { title: "Entrar — DZ23 Jurídico.IA" },
      { name: "description", content: "Acesse sua conta DZ23 Jurídico.IA para gerenciar processos, contratos e a Sofia IA." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("[LoginPage] Attempting login for:", email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("[LoginPage] Login error:", error.message);
        toast.error("Erro ao entrar", { description: error.message });
        return;
      }

      console.log("[LoginPage] Login successful, session user:", data.session?.user?.email);
      console.log("[LoginPage] Access Token (prefix):", data.session?.access_token?.substring(0, 10));
      
      toast.success("Bem-vindo de volta!");
      
      // Delay for session persistence
      setTimeout(() => {
        console.log("[LoginPage] Navigating to dashboard...");
        navigate({ to: "/dashboard" as any });
      }, 500);
    } catch (err: any) {
      toast.error("Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-xl border-none">
        <CardHeader className="space-y-1 text-center">
          <h1 className="sr-only">Entrar no DZ23 Jurídico.IA</h1>
          <CardTitle className="text-3xl font-black tracking-tighter" aria-hidden="true">Entrar</CardTitle>
          <CardDescription>
            Acesse sua conta DZ23 Jurídico.IA
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="email" 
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
                <Link 
                  to="/auth/forgot-password" 
                  className="text-xs text-primary hover:underline"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full font-bold h-11" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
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
    </div>
  );
}