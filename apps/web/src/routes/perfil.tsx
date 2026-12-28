import { createFileRoute, Link } from "@tanstack/react-router";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";

export const Route = createFileRoute("/perfil")({
  component: ProfilePage,
});

function ProfilePage() {
  const { loading, isAuthenticated, hasProfileError } = useAuth();
  if (loading) return <p role="status">Validando acesso ao perfil…</p>;
  if (!isAuthenticated) return <p role="alert">Entre para consultar seu perfil.</p>;
  if (hasProfileError)
    return <p role="alert">Não foi possível confirmar a identidade do perfil.</p>;
  return <ProfileContent />;
}

function ProfileContent() {
  const { user, profile } = useAuth();
  const online = useOnlineStatus();
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Conta / identidade
        </p>
        <h1 className="font-serif text-3xl font-semibold">Meu perfil</h1>
        <p className="text-sm text-muted-foreground">Informações disponíveis na sessão atual.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Identidade da sessão</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">E-mail da sessão</dt>
              <dd className="break-all font-medium">{user?.email ?? "Não informado"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Papel informado</dt>
              <dd className="font-medium">{profile?.role?.name ?? "Não informado"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <Alert role="status">
        <AlertTitle>{online ? "Edição de perfil indisponível" : "Sem conexão"}</AlertTitle>
        <AlertDescription>
          Alterações de perfil, avatar e senha dependem de um contrato autorizado de identidade.
          Nenhuma alteração foi enviada.
        </AlertDescription>
      </Alert>
      <Link to="/dashboard" className="inline-block text-sm text-primary underline">
        Voltar à entrada e à ajuda
      </Link>
    </div>
  );
}
