import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <img
            src="/dz23-juridico-logo.webp"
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
          <CardTitle className="text-2xl font-bold">Recuperar senha</CardTitle>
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
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
