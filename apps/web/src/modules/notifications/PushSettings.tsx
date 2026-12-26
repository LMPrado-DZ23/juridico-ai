import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { PushPreferences } from "./PushPreferences";
import { pushCapability } from "./push";
import { createPushService, PUSH_BACKEND_HOMOLOGADO } from "./push-service";

export function PushSettings() {
  const { loading, isAuthenticated, hasProfileError, user, profile } = useAuth();
  if (loading) return <p role="status">Validando sessão…</p>;
  if (
    !isAuthenticated ||
    hasProfileError ||
    !user?.id ||
    !profile?.company_id ||
    profile.id !== user.id
  )
    return <p role="alert">Entre em uma empresa para configurar notificações.</p>;
  if (!PUSH_BACKEND_HOMOLOGADO) return <PushPreferences />;
  return (
    <ScopedPushSettings
      key={JSON.stringify([user.id, profile.company_id])}
      userId={user.id}
      companyId={profile.company_id}
    />
  );
}

function ScopedPushSettings({ userId, companyId }: { userId: string; companyId: string }) {
  const [data, setData] = useState<{
    port: ReturnType<ReturnType<typeof createPushService>["createPort"]>;
    initial: { enabled: boolean; preferences: import("./push").PushPreferences };
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [online, setOnline] = useState(
    () => typeof navigator === "undefined" || navigator.onLine !== false,
  );
  const loaded = useRef(false);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine !== false);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    if (!online || loaded.current) return;
    const controller = new AbortController();
    setData(null);
    setFailed(false);
    async function load() {
      try {
        let endpoint: string | null = null;
        if (pushCapability() === "supported") {
          const registration = await navigator.serviceWorker.getRegistration();
          endpoint = (await registration?.pushManager.getSubscription())?.endpoint ?? null;
        }
        if (controller.signal.aborted) return;
        const service = createPushService(userId, companyId);
        const status = await service.getStatus(endpoint, controller.signal);
        if (!controller.signal.aborted) {
          loaded.current = true;
          setData({
            port: service.createPort(status.publicVapidKey),
            initial: { enabled: status.enabled, preferences: status.preferences },
          });
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [userId, companyId, revision, online]);
  if (failed)
    return (
      <section role="alert">
        <p>Não foi possível carregar as notificações deste dispositivo.</p>
        <button type="button" onClick={() => setRevision((n) => n + 1)}>
          Tentar novamente
        </button>
      </section>
    );
  if (!data && !online) return <p role="status">Sem conexão. Notificações indisponíveis.</p>;
  if (!data) return <p role="status">Carregando notificações…</p>;
  return <PushPreferences port={data.port} initial={data.initial} />;
}
