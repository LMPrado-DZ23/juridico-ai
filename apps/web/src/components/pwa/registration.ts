// Compartilha apenas a tentativa em andamento. Falhas permitem nova tentativa.
const pending = new WeakMap<ServiceWorkerContainer, Promise<ServiceWorkerRegistration>>();

export function ensurePwaRegistration(
  workers: ServiceWorkerContainer,
): Promise<ServiceWorkerRegistration> {
  const existing = pending.get(workers);
  if (existing) return existing;

  const attempt = (async () => {
    // A politica vale para o registro inicial e para todas as recuperacoes.
    if (document.readyState !== "complete") {
      await new Promise<void>((resolve) =>
        window.addEventListener("load", () => resolve(), { once: true }),
      );
    }
    const registration = await workers.getRegistration();
    return registration ?? workers.register("/sw.js");
  })();
  pending.set(workers, attempt);
  void attempt.then(
    () => {
      if (pending.get(workers) === attempt) pending.delete(workers);
    },
    () => {
      if (pending.get(workers) === attempt) pending.delete(workers);
    },
  );
  return attempt;
}
