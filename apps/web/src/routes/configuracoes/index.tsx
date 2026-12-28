import { LegacySettingsPage } from "@/components/legacy/LegacySettingsPage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";

export const Route = createFileRoute("/configuracoes/")({
  head: () => ({
    meta: [
      { title: "Administração — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});

export function SettingsPage() {
  const surface = import.meta.env.VITE_PRODUCT_SURFACE;
  return surface === undefined || surface === "" || surface === "web" ? (
    <LegacySettingsPage />
  ) : (
    <ProgramSettingsPage />
  );
}

export function ProgramSettingsPage() {
  return (
    <PermissionGate
      permission="settings.view"
      requireAuthenticated
      loadingFallback={<p role="status">Validando acesso à administração…</p>}
      fallback={
        <p role="alert">
          Você não possui acesso à administração ou não foi possível confirmar sua sessão.
        </p>
      }
    >
      <Administration />
    </PermissionGate>
  );
}

function Administration() {
  const online = useOnlineStatus();
  const { profile, permissions, isAdmin } = useAuth();
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Controles / Administração
        </p>
        <h1 className="font-serif text-3xl font-semibold">Administração do escritório</h1>
        <p className="text-sm text-muted-foreground">
          Consulte o acesso da sessão e as funções administrativas disponíveis.
        </p>
      </header>
      {!online && (
        <Alert role="status">
          <AlertTitle>Sem conexão</AlertTitle>
          <AlertDescription>Alterações administrativas estão pausadas.</AlertDescription>
        </Alert>
      )}
      <Tabs defaultValue="pessoas">
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="pessoas">Pessoas e acesso</TabsTrigger>
          <TabsTrigger value="ia">Inteligência artificial</TabsTrigger>
          <TabsTrigger value="dados">Dados e auditoria</TabsTrigger>
        </TabsList>
        <TabsContent value="pessoas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Acesso da sessão</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                Papel informado pela sessão: {profile?.role?.name ?? "Não informado"}
              </p>
              <p className="text-sm text-muted-foreground">Permissões informadas pela sessão</p>
              {permissions.length ? (
                <ul className="flex flex-wrap gap-2">
                  {permissions.map((permission) => (
                    <li key={permission} className="rounded border border-border px-2 py-1 text-xs">
                      {permission}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Nenhuma permissão informada.</p>
              )}
            </CardContent>
          </Card>
          <Alert>
            <AlertTitle>Gestão de pessoas indisponível</AlertTitle>
            <AlertDescription>
              A listagem da equipe, os convites e a alteração de papéis aguardam contrato
              administrativo autorizado. Nenhuma alteração foi enviada.
            </AlertDescription>
          </Alert>
        </TabsContent>
        <TabsContent value="ia" className="space-y-4">
          <Alert>
            <AlertTitle>Administração de IA indisponível</AlertTitle>
            <AlertDescription>
              Provedores, cotas e orçamento ainda não estão disponíveis por contrato autorizado.
            </AlertDescription>
          </Alert>
          {(isAdmin || permissions.includes("ai.view")) && (
            <Link to="/ia" className="inline-block text-sm text-primary underline">
              Consultar central de IA
            </Link>
          )}
        </TabsContent>
        <TabsContent value="dados">
          <Alert>
            <AlertTitle>Consulta de auditoria</AlertTitle>
            <AlertDescription>
              Consulte a disponibilidade da trilha e dos controles de privacidade na{" "}
              <Link to="/auditoria" className="underline">
                área de auditoria
              </Link>
              .
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
}
