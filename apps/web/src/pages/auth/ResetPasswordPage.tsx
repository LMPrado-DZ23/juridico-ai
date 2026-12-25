import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  beginPasswordRecovery,
  getPasswordRecoveryGeneration,
  subscribePasswordRecovery,
  discardPasswordRecovery,
  updateRecoveredPassword,
} from "@/services/auth/password-recovery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [recovery, setRecovery] = useState<"checking" | "ready" | "invalid">("checking");
  const mountedRef = useRef(false);
  const recoveryTicket = useRef<number | undefined>(undefined);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [confirmationError, setConfirmationError] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    mountedRef.current = true;
    const pending = beginPasswordRecovery();
    const ticket = getPasswordRecoveryGeneration();
    recoveryTicket.current = ticket;
    const unsubscribe = subscribePasswordRecovery(() => {
      if (mountedRef.current && getPasswordRecoveryGeneration() !== ticket) setRecovery("invalid");
    });
    void pending.then((valid) => {
      if (mountedRef.current)
        setRecovery(valid && getPasswordRecoveryGeneration() === ticket ? "ready" : "invalid");
    });
    return () => {
      mountedRef.current = false;
      unsubscribe();
      queueMicrotask(() => {
        if (!mountedRef.current) discardPasswordRecovery(ticket);
      });
    };
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (recovery !== "ready" || loading) return;
    if (password !== confirmPassword) {
      setConfirmationError(true);
      confirmRef.current?.focus();
      return;
    }

    const ticket = recoveryTicket.current;
    if (ticket === undefined || getPasswordRecoveryGeneration() !== ticket) return;
    setLoading(true);

    try {
      const updated = await updateRecoveredPassword(password);
      if (!mountedRef.current) return;
      if (!updated || getPasswordRecoveryGeneration() !== ticket + 1) {
        if (getPasswordRecoveryGeneration() !== ticket) return;
        toast.error("Não foi possível atualizar a senha. Solicite um novo link se necessário.");
        return;
      }
      toast.success("Senha atualizada!");
      void navigate({ to: "/auth/login", replace: true });
    } catch {
      if (!mountedRef.current || getPasswordRecoveryGeneration() !== ticket) return;
      toast.error("Não foi possível atualizar a senha.");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-1">
          <img
            src="/dz23-juridico-logo.webp"
            alt="DZ23 Jurídico.IA"
            className="mb-3 h-12 w-auto max-w-[190px] object-contain object-left"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Nova senha</h1>
          <CardDescription>Escolha uma nova senha segura para sua conta</CardDescription>
        </CardHeader>
        {recovery === "checking" && <p role="status">Validando o link de recuperação…</p>}
        {recovery === "invalid" && (
          <div role="alert">
            <p>Link inválido, expirado ou indisponível. Solicite uma nova recuperação.</p>
            <Button onClick={() => void navigate({ to: "/auth/forgot-password" })}>
              Solicitar novo link
            </Button>
          </div>
        )}
        {recovery === "ready" && (
          <form onSubmit={handleUpdate}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Nova senha</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  autoComplete="new-password"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setConfirmationError(false);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar nova senha</Label>
                <Input
                  id="confirm-password"
                  ref={confirmRef}
                  autoComplete="new-password"
                  aria-invalid={confirmationError}
                  aria-describedby={confirmationError ? "confirmation-error" : undefined}
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setConfirmationError(false);
                  }}
                />
                {confirmationError && (
                  <p id="confirmation-error" role="alert">
                    As senhas não coincidem.
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button className="h-11 w-full font-medium" type="submit" disabled={loading}>
                {loading ? "Atualizando..." : "Atualizar senha"}
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
