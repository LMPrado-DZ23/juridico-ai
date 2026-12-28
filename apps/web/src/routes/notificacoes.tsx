import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { PushSettings } from "@/modules/notifications/PushSettings";
import { NotificationInbox } from "@/modules/notifications/NotificationInbox";
import { createInboxPort, INBOX_BACKEND_HOMOLOGADO } from "@/modules/notifications/inbox-service";
import { useMemo } from "react";
import { resolveProductSurface } from "@/lib/program-scope";
import { rememberLoginDestination } from "@/services/auth/login-destination";

export const Route = createFileRoute("/notificacoes")({
  head: () => ({
    meta: [
      { title: "Notificações — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { loading, isAuthenticated, hasProfileError, user, profile } = useAuth();
  const userId = user?.id;
  const companyId = profile?.company_id;
  const port = useMemo(
    () =>
      INBOX_BACKEND_HOMOLOGADO && userId && companyId && profile?.id === userId
        ? createInboxPort(userId, companyId)
        : undefined,
    [userId, companyId, profile?.id],
  );
  if (loading) return <p role="status">Validando sua sessão…</p>;
  if (!isAuthenticated || hasProfileError || !userId || !companyId || profile?.id !== userId) {
    return (
      <section className="space-y-3 p-6">
        <h1 className="text-2xl font-semibold">Notificações</h1>
        <p>Entre com uma sessão válida para consultar seus avisos.</p>
        <Link
          to="/auth/login"
          className="inline-flex min-h-11 items-center underline"
          onClick={() => rememberLoginDestination("/notificacoes")}
        >
          Entrar
        </Link>
      </section>
    );
  }
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <h1 className="text-3xl font-semibold">Notificações</h1>
      <NotificationInbox key={`${userId ?? ""}:${companyId ?? ""}`} port={port} />
      {resolveProductSurface(import.meta.env.VITE_PRODUCT_SURFACE) === "pc" ? (
        <p className="text-sm text-muted-foreground" role="status">
          Os avisos do Windows com o programa fechado dependem da instalação do programa.
        </p>
      ) : (
        <PushSettings />
      )}
    </main>
  );
}
