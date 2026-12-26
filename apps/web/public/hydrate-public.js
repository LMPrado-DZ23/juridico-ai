// O HTML pré-renderizado fica visível antes de baixar o grafo da aplicação.
// O temporizador cobre abas em segundo plano, onde requestAnimationFrame pausa.
(() => {
  const entry = document.currentScript?.dataset.entry;
  if (!entry || !/^\/assets\/[A-Za-z0-9_.-]+\.js$/.test(entry)) return;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    void import(entry);
  };
  setTimeout(start, 1000);
  requestAnimationFrame(() => requestAnimationFrame(start));
})();
