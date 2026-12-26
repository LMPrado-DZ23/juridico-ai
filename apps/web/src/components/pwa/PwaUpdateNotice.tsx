import { useEffect, useRef, useState } from "react";

const CHECK_INTERVAL_MS = 60_000;

// A conectividade pode mudar durante uma operação assíncrona.
function isOnline(): boolean {
  return navigator.onLine;
}

// A atualização aguarda o encerramento das abas. Nenhuma recarga é forçada.
export function PwaUpdateNotice() {
  const [waiting, setWaiting] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [failed, setFailed] = useState(false);
  const observedWorker = useRef<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const workers = navigator.serviceWorker;
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let installing: ServiceWorker | null = null;
    let lastCheck = -Infinity;
    let checking = false;
    let generation = 0;

    const inspect = () => {
      if (disposed) return;
      const candidate = workers.controller ? (registration?.waiting ?? null) : null;
      if (candidate && candidate !== observedWorker.current) {
        observedWorker.current = candidate;
        setDismissed(false);
      }
      const available = Boolean(candidate);
      setWaiting(available);
      if (available) setFailed(false);
    };
    const watchInstalling = () => {
      installing?.removeEventListener("statechange", inspect);
      installing = registration?.installing ?? null;
      installing?.addEventListener("statechange", inspect);
      inspect();
    };
    const attach = (value: ServiceWorkerRegistration | undefined) => {
      if (disposed || !value || registration === value) return;
      registration?.removeEventListener("updatefound", watchInstalling);
      installing?.removeEventListener("statechange", inspect);
      registration = value;
      registration.addEventListener("updatefound", watchInstalling);
      watchInstalling();
    };
    const controllerChanged = () => {
      generation++;
      observedWorker.current = null;
      if (disposed) return;
      setWaiting(false);
      setDismissed(false);
      setFailed(false);
    };
    const loadRegistration = async () => {
      try {
        const value = await workers.getRegistration();
        if (value) attach(value);
        else void workers.ready?.then(attach).catch(() => {});
      } catch {
        if (!disposed && isOnline()) setFailed(true);
      }
    };
    const check = async () => {
      if (disposed || !isOnline() || checking || Date.now() - lastCheck < CHECK_INTERVAL_MS) return;
      lastCheck = Date.now();
      checking = true;
      const current = generation;
      try {
        if (!registration) await loadRegistration();
        if (disposed || current !== generation || !registration || !workers.controller) return;
        await registration.update();
        if (!disposed && current === generation) {
          setFailed(false);
          inspect();
        }
      } catch {
        if (!disposed && current === generation && isOnline()) setFailed(true);
      } finally {
        checking = false;
      }
    };
    const resume = () => {
      void check();
    };
    workers.addEventListener("controllerchange", controllerChanged);
    window.addEventListener("focus", resume);
    window.addEventListener("online", resume);
    void loadRegistration();
    return () => {
      disposed = true;
      generation++;
      workers.removeEventListener("controllerchange", controllerChanged);
      window.removeEventListener("focus", resume);
      window.removeEventListener("online", resume);
      registration?.removeEventListener("updatefound", watchInstalling);
      installing?.removeEventListener("statechange", inspect);
    };
  }, []);

  if ((!waiting || dismissed) && !failed) return null;
  return (
    <aside role="status" className="border-b bg-muted px-4 py-3 text-sm">
      {waiting && !dismissed ? (
        <>
          <p>
            Uma atualização está disponível. Salve suas edições no servidor antes de fechar todas as
            abas do DZ23. A atualização será aplicada ao reabrir o aplicativo.
          </p>
          <button
            type="button"
            className="mt-2 min-h-11 underline"
            onClick={() => setDismissed(true)}
          >
            Avisar depois
          </button>
        </>
      ) : (
        <p>
          Não foi possível verificar atualizações. A verificação será tentada novamente ao retornar
          ao aplicativo.
        </p>
      )}
    </aside>
  );
}
