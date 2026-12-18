import { createFileRoute, Link, useSearch, redirect } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "../../integrations/supabase/client";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";
import { toast } from "sonner";
import { AlertCircle, UserPlus, Loader2, Eye, EyeOff } from "lucide-react";
import { Alert, AlertDescription } from "../../components/ui/alert";

export const Route = createFileRoute("/auth/register")({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      throw redirect({ to: '/dashboard' });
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
  const [inviteData, setInviteData] = useState<any>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  
  
  const search = useSearch({ from: "/auth/register" }) as { token?: string };
  const token = search.token;

  useEffect(() => {
    const validateToken = async () => {
      if (!token) return;

      setIsValidatingToken(true);
      try {
        const { data: invite, error } = await supabase
          .from('user_invites' as any)
          .select('*')
          .eq('token', token)
          .eq('status', 'pending')
          .single();

        if (error || !invite) {
          setTokenError("Convite inválido ou já utilizado.");
          return;
        }

        const expiresAt = (invite as any).expires_at ? new Date((invite as any).expires_at) : null;
        if (expiresAt && expiresAt < new Date()) {
          setTokenError("Este convite expirou.");
          return;
        }

        setInviteData(invite);
        setEmail((invite as any).email);
      } catch (err) {
        setTokenError("Erro ao validar convite.");
      } finally {
        setIsValidatingToken(false);
      }
    };

    validateToken();
  }, [token]);
  

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Senhas não coincidem");
      return;
    }

    setLoading(true);
    
    try {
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

      if (inviteData) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await supabase
          .from('users' as any)
          .update({ 
            company_id: inviteData.company_id, 
            role_id: inviteData.role_id,
            onboarding_completed: true 
          } as any)
          .eq('email', email);

        await supabase
          .from('user_invites' as any)
          .update({ status: 'accepted' })
          .eq('id', inviteData.id);
          
        toast.success("Bem-vindo ao escritório!");
      } else {
        toast.success("Conta criada!");
      }
      
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error("Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  if (isValidatingToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-xl border-none">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-black tracking-tighter">Criar Conta</CardTitle>
          <CardDescription>
            {inviteData 
              ? "Você foi convidado para o escritório."
              : "Comece sua jornada jurídica agora."}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            {tokenError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{tokenError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="fullName">Nome completo</Label>
              <Input id="fullName" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} readOnly={!!inviteData} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="pr-10"
                />
                <button
                  type="button"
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
                  required 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full font-bold h-11" type="submit" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
              {inviteData ? "Aceitar Convite" : "Criar Minha Conta"}
            </Button>
            <div className="text-center text-sm text-muted-foreground">
              Já tem conta? <Link to="/auth/login" className="text-primary font-bold hover:underline">Entrar</Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}