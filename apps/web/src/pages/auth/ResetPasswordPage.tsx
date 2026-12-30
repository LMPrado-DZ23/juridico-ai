import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { getLogger } from "@/services/logger";

const logger = getLogger("ResetPasswordPage");

export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        logger.error("Password update failed", { error: error.message });
        toast.error("Erro ao atualizar senha", {
          description: error.message,
        });
        return;
      }

      logger.info("Password updated successfully");
      toast.success("Senha atualizada!", {
        description: "Sua senha foi alterada com sucesso.",
      });
      navigate({ to: "/" });
    } catch (err) {
      logger.error("Unexpected error during password update", { error: err });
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
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Nova senha</h1>
          <CardDescription>Escolha uma nova senha segura para sua conta</CardDescription>
        </CardHeader>
        <form onSubmit={handleUpdate}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Nova senha</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar nova senha</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="h-11 w-full font-medium" type="submit" disabled={loading}>
              {loading ? "Atualizando..." : "Atualizar senha"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
