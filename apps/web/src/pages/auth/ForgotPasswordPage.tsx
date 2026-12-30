import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { getLogger } from "@/services/logger";
import { ChevronLeft } from "lucide-react";

const logger = getLogger("ForgotPasswordPage");

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) {
        logger.warn("Password reset request failed", { email, error: error.message });
        toast.error("Erro ao solicitar recuperação", {
          description: error.message,
        });
        return;
      }

      logger.info("Password reset email sent", { email });
      toast.success("E-mail enviado!", {
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
      navigate({ to: "/auth/login" });
    } catch (err) {
      logger.error("Unexpected error during password reset", { error: err });
      toast.error("Ocorreu um erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1">
          <img
            src="/dz23-juridico-logo.webp"
            srcSet="/dz23-juridico-logo-160.webp 160w, /dz23-juridico-logo-320.webp 320w, /dz23-juridico-logo-480.webp 480w, /dz23-juridico-logo.webp 800w"
            sizes="180px"
            width={800}
            height={253}
            alt="DZ23 Jurídico.IA"
            className="mb-3 h-12 w-auto max-w-[190px] object-contain object-left"
          />
          <div className="flex items-center mb-2">
            <Button
              variant="ghost"
              size="sm"
              className="pl-0"
              onClick={() => navigate({ to: "/auth/login" })}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Voltar ao login
            </Button>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Recuperar senha</h1>
          <CardDescription>Enviaremos um link para você redefinir sua senha</CardDescription>
        </CardHeader>
        <form onSubmit={handleReset}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="h-11 w-full font-medium" type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
