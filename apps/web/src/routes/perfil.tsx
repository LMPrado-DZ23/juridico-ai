import { createFileRoute } from "@tanstack/react-router";
import { Lock, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { RecoverySupportSettings } from "@/components/auth/RecoverySupportSettings";
import { TotpSettings } from "@/components/auth/TotpSettings";
import { PasskeySecurity } from "@/components/auth/PasskeySecurity";
import { PushSettings } from "@/modules/notifications/PushSettings";
import { ConnectedProfileEditor } from "@/modules/profile/ConnectedProfileEditor";

export const Route = createFileRoute("/perfil")({
  component: ProfilePage,
});

function ProfileUnavailable({
  name,
  email,
  identity,
}: {
  name?: string | null;
  email?: string | null;
  identity: { userId: string; companyId: string };
}) {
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
        <AlertTitle>Alterações de conta</AlertTitle>
        <AlertDescription>
          Alterações de avatar e senha aguardam o contrato oficial de identidade.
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
      <ConnectedProfileEditor
        key={JSON.stringify(identity)}
        identity={identity}
        fullName={name}
        email={email}
      />
      <TotpSettings />
      <RecoverySupportSettings userId={identity.userId} />
      <PasskeySecurity />
      <PushSettings />
    </div>
  );
}

function ProfilePage() {
  const { loading, isAuthenticated, hasProfileError, profile, user } = useAuth();
  if (loading) return <p role="status">Validando sua sessão…</p>;
  if (
    !isAuthenticated ||
    hasProfileError ||
    !user?.id ||
    !profile?.company_id ||
    profile.id !== user.id
  ) {
    return <p role="alert">Entre com uma sessão válida para consultar seu perfil.</p>;
  }
  return (
    <ProfileUnavailable
      name={profile?.full_name}
      email={profile?.email}
      identity={{ userId: user.id, companyId: profile.company_id }}
    />
  );
}
