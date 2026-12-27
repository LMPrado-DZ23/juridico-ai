import { useEffect, useRef, useState } from "react";
import { ensurePwaRegistration } from "./registration";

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
  const [checking, setChecking] = useState(false);
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || isOnline());
  const noticeRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const restoreFocus = () => {
    if (noticeRef.current?.contains(document.activeElement) && previousFocus.current?.isConnected) {
      previousFocus.current.focus();
    }
  };
  const observedWorker = useRef<ServiceWorker | null>(null);
  const retryCheck = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const workers = navigator.serviceWorker;
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let installing: ServiceWorker | null = null;
    let lastCheck = -Infinity;
    let checking = false;
    let generation = 0;
    let loading: { generation: number; promise: Promise<boolean> } | undefined;

    const inspect = () => {
      if (disposed) return;
      const candidate = workers.controller ? (registration?.waiting ?? null) : null;
      if (candidate && candidate !== observedWorker.current) {
        observedWorker.current = candidate;
        setDismissed(false);
      }
      const available = Boolean(candidate);
      if (!available) restoreFocus();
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
      restoreFocus();
      observedWorker.current = null;
      if (disposed) return;
      setWaiting(false);
      setDismissed(false);
      setFailed(false);
      void loadRegistration();
    };
    const loadRegistration = (): Promise<boolean> => {
      const current = generation;
      if (loading?.generation === current) return loading.promise;
      const promise = (async () => {
        try {
          const value = import.meta.env.PROD
            ? await ensurePwaRegistration(workers)
            : await workers.getRegistration();
          if (disposed || current !== generation) return false;
          if (value) attach(value);
          else
            void workers.ready
              ?.then((ready) => {
                if (!disposed && current === generation) attach(ready);
              })
              .catch(() => {});
          return true;
        } catch {
          if (!disposed && current === generation && isOnline()) setFailed(true);
          return false;
        }
      })();
      loading = { generation: current, promise };
      void promise.finally(() => {
        if (loading?.promise === promise) loading = undefined;
      });
      return promise;
    };
    const check = async (manual = false) => {
      if (
        disposed ||
        !isOnline() ||
        checking ||
        (!manual && Date.now() - lastCheck < CHECK_INTERVAL_MS)
      )
        return;
      lastCheck = Date.now();
      checking = true;
      setChecking(true);
      const current = generation;
      try {
        const loaded = registration ? true : await loadRegistration();
        if (disposed || current !== generation) return;
        if (!registration || !workers.controller) {
          if (loaded) {
            restoreFocus();
            setFailed(false);
          }
          return;
        }
        await registration.update();
        if (!disposed && current === generation) {
          restoreFocus();
          setFailed(false);
          inspect();
        }
      } catch {
        if (!disposed && current === generation && isOnline()) setFailed(true);
      } finally {
        checking = false;
        if (!disposed) setChecking(false);
      }
    };
    retryCheck.current = () => void check(true);
    const resume = () => {
      setOnline(isOnline());
      void check();
    };
    const offline = () => setOnline(false);
    workers.addEventListener("controllerchange", controllerChanged);
    window.addEventListener("focus", resume);
    window.addEventListener("online", resume);
    window.addEventListener("offline", offline);
    void loadRegistration();
    return () => {
      disposed = true;
      retryCheck.current = null;
      generation++;
      workers.removeEventListener("controllerchange", controllerChanged);
      window.removeEventListener("focus", resume);
      window.removeEventListener("online", resume);
      window.removeEventListener("offline", offline);
      registration?.removeEventListener("updatefound", watchInstalling);
      installing?.removeEventListener("statechange", inspect);
    };
  }, []);

  if ((!waiting || dismissed) && !failed) return null;
  return (
    <aside
      ref={noticeRef}
      role="status"
      className="border-b bg-muted px-4 py-3 text-sm"
      onFocus={(event) => {
        if (
          event.relatedTarget instanceof HTMLElement &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          previousFocus.current = event.relatedTarget;
        }
      }}
    >
      {waiting && !dismissed ? (
        <>
          <p>
            Uma atualização está disponível. Salve suas edições no servidor antes de fechar todas as
            abas do DZ23. A atualização será aplicada ao reabrir o aplicativo.
          </p>
          <button
            type="button"
            className="mt-2 min-h-11 underline"
            onClick={() => {
              restoreFocus();
              setDismissed(true);
            }}
          >
            Avisar depois
          </button>
        </>
      ) : (
        <>
          <p>
            {online
              ? "Não foi possível verificar atualizações. Você pode tentar novamente ao retornar ao aplicativo."
              : "Sem conexão. Conecte-se para verificar atualizações."}
          </p>
          <button
            type="button"
            className="mt-2 min-h-11 underline"
            aria-disabled={checking || !online}
            onClick={() => {
              if (!checking && online) retryCheck.current?.();
            }}
          >
            {checking ? "Verificando…" : "Tentar verificar novamente"}
          </button>
        </>
      )}
    </aside>
  );
}
