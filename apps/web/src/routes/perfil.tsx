import { createFileRoute } from "@tanstack/react-router";
import { Lock, User } from "lucide-react";
import { PermissionGate } from "../components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { PushPreferences } from "@/modules/notifications/PushPreferences";

export const Route = createFileRoute("/perfil")({
  component: ProfilePage,
});

function ProfileUnavailable() {
  return (
    <div className="container mx-auto max-w-4xl space-y-6 py-8">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Conta / identidade
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Meu Perfil</h1>
        <p className="text-muted-foreground">Informações pessoais e preferências.</p>
      </header>

      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Perfil indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          A leitura e a alteração de perfil, avatar e senha aguardam o contrato oficial de
          identidade. Nenhum dado pessoal, URL pública de avatar ou confirmação de alteração é
          fabricado pelo frontend.
        </AlertDescription>
      </Alert>

      <Card className="rounded-md shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" aria-hidden="true" />
            Conta protegida
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          O perfil será habilitado após existir API autenticada para o próprio usuário, validação de
          campos, upload privado com URL assinada e estados explícitos de erro, sessão expirada e
          offline.
        </CardContent>
      </Card>
      <PushPreferences />
    </div>
  );
}

function ProfilePage() {
  return (
    <PermissionGate
      permission="settings.view"
      loadingFallback={
        <div className="container mx-auto py-8" role="status" aria-live="polite">
          Validando permissão do perfil…
        </div>
      }
      fallback={
        <div className="container mx-auto py-8" role="alert">
          Você não possui permissão para acessar este perfil.
        </div>
      }
    >
      <ProfileUnavailable />
    </PermissionGate>
  );
}
