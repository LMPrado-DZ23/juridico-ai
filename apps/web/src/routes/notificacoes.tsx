import { createFileRoute, Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { PushPreferences } from "@/modules/notifications/PushPreferences";
import { NotificationInbox } from "@/modules/notifications/NotificationInbox";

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
  const { loading, isAuthenticated, hasProfileError } = useAuth();
  if (loading) return <p role="status">Validando sua sessão…</p>;
  if (!isAuthenticated || hasProfileError) {
    return (
      <section className="space-y-3 p-6">
        <h1 className="text-2xl font-semibold">Notificações</h1>
        <p>Entre com uma sessão válida para consultar seus avisos.</p>
        <Link to="/auth/login" className="inline-flex min-h-11 items-center underline">
          Entrar
        </Link>
      </section>
    );
  }
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <h1 className="text-3xl font-semibold">Notificações</h1>
      <NotificationInbox />
      <PushPreferences />
    </main>
  );
}
