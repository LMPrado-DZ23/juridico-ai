/* AP-19i. Prévia local. Integrar antes de DZCaseViews e chamar bind após renderizar. */
(function (root) {
  "use strict";
  const routes = new Set(["caso/capa", "caso/midia", "caso/custodia", "caso/memoria", "caso/auxiliares"]);
  const bound = new WeakMap();
  const jobs = [["Linha do tempo", "Lendo os autos", 100], ["Busca de precedentes", "Conferindo na fonte", 70], ["Comparação das peças", "Página 124 de 177", 60], ["Conferência das datas", "Na fila", 0]];
  function model(state) {
    const shared = state.caseViews || (state.caseViews = root.DZCaseViews?.initial() || {
      fase: "Réplica", memoria: ["A cliente aceita acordo que devolva o valor inteiro", "Preferir frases curtas nas peças", "Não citar o nome da criança"], auxiliaresParados: []
    });
    return shared;
  }
  function reduce(state, action) {
    const s = model(state);
    if (action === "fase" && s.fase === "Réplica") s.fase = "Instrução";
    const match = /^(memoria|parar):(\d+)$/.exec(action);
    if (!match) return;
    const i = Number(match[2]);
    if (match[1] === "memoria" && i < s.memoria.length) s.memoria.splice(i, 1);
    if (match[1] === "parar" && i > 0 && i < jobs.length && !s.auxiliaresParados.includes(i)) s.auxiliaresParados.push(i);
  }
  function render(route, state, h) {
    if (!routes.has(route)) return null;
    const s = model(state), e = h.esc;
    const item = (name, detail, extra = "") => `<div class="case-item"><strong>${e(name)}</strong><div>${e(detail)}</div>${extra}</div>`;
    const button = (key, label) => `<button type="button" class="btn-secondary" data-support-action="${key}">${e(label)}</button>`;
    const badge = (text, good = false) => `<span class="status-badge ${good ? "success" : "info"}">${e(text)}</span>`;
    const grid = content => `<div class="case-grid-two">${content}</div>`;
    const confirm = (key, label) => `<details class="support-confirm"><summary>${e(label)}</summary><p>Esta ação altera apenas os dados fictícios desta prévia.</p>${button(key, "Confirmar " + label.toLowerCase())}</details>`;
    let body;
    if (route === "caso/capa") {
      body = h.title("Capa do processo", "") + grid(
        h.box("Processo", item("Número", "0000000-00.0000.0.00.0000, exemplo sem valor") + item("Juízo", "Juizado Especial Cível de Cidade de Exemplo") + item("Fase", s.fase, s.fase === "Réplica" ? confirm("fase", "Mudar para instrução") : "") + item("Valor da causa", "R$ 8.489,00") + item("Segredo de justiça", "Não", badge("Respondido na abertura", true))) +
        h.box("Partes", item("Helena Duarte", "Autora, com Marina Reis") + item("Loja Norte Eletro", "Ré, com advogado próprio"))) +
        h.box("Instâncias e apensos", h.table(["O quê", "Número", "Situação"], [["1º grau", "Principal", "Em andamento"], ["Turma recursal", "Ainda não existe", "Sem recurso"], ["Apenso", "Produção de prova, exemplo", "Ligado ao principal"]])) +
        h.box("Andamentos", item("10/03/2027", "Intimação para réplica") + item("01/03/2027", "Contestação juntada") + item("12/02/2027", "Audiência sem acordo"));
    } else if (route === "caso/midia") {
      body = h.title("Áudio, vídeo e conversas", "Cada trecho mostra quem falou e em que minuto.") + grid(
        h.box("Ligação para a central, 4 min 12 s", item("Helena · 00:18", "O refrigerador parou de gelar de novo.") + item("Atendente · 00:41", "Vou registrar o segundo chamado.") + item("Trecho difícil · 02:05", "Não deu para entender. Ouça antes de usar.")) +
        h.box("Arquivos", item("ligacao-central.mp3", "Original guardado", badge("Transcrito", true)) + item("visita-tecnico.mp4", "2 min 30 s", badge("Transcrito", true)) + item("conversa-loja.zip", "86 mensagens", badge("Conferir origem")) + h.go("caso/custodia", "Ver a cadeia de custódia", "btn-secondary")));
    } else if (route === "caso/custodia") {
      body = h.title("Cadeia de custódia", "Origem, recebimento e conferência de cada prova.") + h.table(["Quando", "Prova", "O que aconteceu", "Quem", "Arquivo intacto?"], [
        ["02/02, 09:10", "Ligação para a central", "Recebida da cliente", "Marina Reis", badge("Sim", true)],
        ["02/02, 09:12", "Ligação para a central", "Cópia guardada, original travado", "Programa", badge("Sim", true)],
        ["03/02, 14:00", "Fotos dos alimentos", "Recebidas sem a data original", "Marina Reis", badge("Sem origem completa")],
        ["03/02, 14:20", "Conversa com a loja", "Exportada do aplicativo", "Helena Duarte", badge("Sim", true)]]);
    } else if (route === "caso/memoria") {
      body = h.title("Memória do caso", "O que a Sofia lembra. Você vê tudo e apaga quando quiser.") + h.box("Memórias guardadas", s.memoria.length ? s.memoria.map((m, i) => item(m, "Guardado por Marina Reis", confirm("memoria:" + i, "Apagar"))).join("") : "<p>Nenhuma memória guardada.</p>");
    } else {
      body = h.title("Auxiliares da Sofia", "Vários trabalhos ao mesmo tempo. Você pode parar qualquer um.") + h.box("Trabalhos", jobs.map(([name, desc, percent], i) => {
        const stopped = s.auxiliaresParados.includes(i);
        return item(name, stopped ? "Parado por você" : desc, stopped ? badge("Parado") : `<progress max="100" value="${percent}" aria-label="${e(name)}"></progress> ${percent}% ` + (percent === 100 ? badge("Pronto", true) : button("parar:" + i, "Parar")));
      }).join("") + "<p>Gasto somado: R$ 1,12 de R$ 5,00 (simulado).</p>");
    }
    return `<section data-support-view="${route}">${body}</section>`;
  }
  render.bind = function (container, state, helpers) {
    if (bound.has(container)) { bound.set(container, {state, helpers}); return; }
    bound.set(container, {state, helpers});
    container.addEventListener("click", event => {
      const button = event.target.closest?.("[data-support-action]");
      const section = button?.closest("[data-support-view]");
      if (!section || !container.contains(section)) return;
      event.preventDefault(); event.stopPropagation();
      const ctx = bound.get(container), route = section.dataset.supportView;
      reduce(ctx.state, button.dataset.supportAction);
      const template = container.ownerDocument.createElement("template");
      template.innerHTML = render(route, ctx.state, ctx.helpers);
      const next = template.content.firstElementChild;
      section.replaceWith(next);
      const heading = next.querySelector("h1");
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    });
  };
  render.reduce = reduce;
  render.routes = Array.from(routes);
  root.DZCaseSupportFidelity = render;
})(typeof window !== "undefined" ? window : globalThis);
