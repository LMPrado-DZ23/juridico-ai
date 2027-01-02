import test from "node:test";
import assert from "node:assert/strict";
import views from "./case-views.js";

const helpers = {
  title: (t, sub, action) => `<h1>${t}</h1>${sub}${action}`,
  box: (t, body) => `<section><h2>${t}</h2>${body}</section>`,
  table: (head, rows) => `<table>${head.join("|")}${rows.flat().join("|")}</table>`,
  go: (r, label) => `<a href="#${r}">${label}</a>`,
  act: (a, label) => `<button data-action="${a}">${label}</button>`,
  page: n => `<a data-page="${n}">fl. ${n}</a>`,
  esc: s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]))
};
const routes = [
  "caso/memoria", "caso/capa", "caso/midia", "caso/custodia", "caso/auxiliares",
  "caso/documentos", "caso/sofia", "caso/inventario", "caso/provas",
  "caso/angulos", "caso/quadro", "caso/contestado", "caso/nulidades",
  "caso/prescricao", "caso/documental", "caso/tabela", "caso/debate",
  "caso/simulacao", "caso/tribunal", "caso/pedidos", "caso/peca",
  "caso/visual", "caso/evidencia", "aprovacoes", "pronta"
];
test("B-01 preserva a citação B na peça após liberação motivada", () => {
  const state = {};
  views.reduce(state, "caso-fonte-b", "Referência simulada mantida para revisão posterior da fonte.");
  const html = views("caso/peca", state, helpers);
  const replica = html.split("RÉPLICA")[1].split("</section>")[0];
  assert.match(replica, /Precedente de exemplo B/);
  assert.match(replica, /Fonte não confirmada/);
  assert.match(html, /Liberada com motivo registrado/);
});
test("memória, fase e auxiliares respondem em memória", () => {
  const state = {};
  views.reduce(state, "caso-apagar-memoria:0");
  assert.equal(state.caseViews.memoria.length, 2);
  views.reduce(state, "caso-fase");
  assert.equal(state.caseViews.fase, "Instrução");
  views.reduce(state, "caso-parar-auxiliar:2");
  assert.match(views("caso/auxiliares", state, helpers), /Parado por você/);
});
test("renderiza rotas conhecidas e ignora as demais", () => {
  for (const route of routes) assert.match(views(route, {}, helpers), /<h1>/);
  assert.equal(views("caso/desconhecido", {}, helpers), null);
  assert.match(views("caso/documentos", {}, helpers), /Helena Duarte contra Loja Norte Eletro/);
});
test("aprovação exige decisões humanas e justificativa para liberar a citação não confirmada", () => {
  const state = {};
  const act = (a,v) => views.reduce(state,a,v);
  act("caso-confirmar-aprovacao", "confirmado");
  assert.equal(state.caseViews.aprovado, false);
  for (let i=0;i<3;i++) act("caso-aceitar:"+i);
  act("caso-remover-citacao");
  act("caso-fonte-b", " ");
  act("caso-fonte-b", "x");
  assert.equal(state.caseViews.motivoB, "");
  act("caso-confirmar-aprovacao", "confirmado");
  assert.equal(state.caseViews.aprovado, false);
  act("caso-fonte-b", "Referência simulada mantida apenas para revisão posterior da fonte.");
  assert.match(views("caso/peca", state, helpers), /Fonte não confirmada/);
  assert.match(views("caso/peca", state, helpers), /data-case-value="confirmado"/);
  act("caso-confirmar-aprovacao");
  assert.equal(state.caseViews.aprovado, false);
  act("caso-confirmar-aprovacao", "confirmado");
  assert.equal(state.caseViews.aprovado, true);
  assert.match(views("pronta", state, helpers), /Peça aprovada/);
  act("caso-pedido:0");
  assert.equal(state.caseViews.aprovado, false);
  assert.match(views("pronta", state, helpers), /ainda não aprovada/);
});
test("Sofia só responde à pergunta conhecida e elimina fontes anteriores", () => {
  const state = {};
  views.reduce(state, "caso-perguntar", "A loja provou o mau uso?");
  assert.deepEqual(state.caseViews.fontes, [124,38,41]);
  views.reduce(state, "caso-perguntar", "Qual é o prazo de recurso?");
  assert.deepEqual(state.caseViews.fontes, []);
  assert.match(state.caseViews.resposta, /só responde à pergunta de exemplo/);
});
test("decisões resolvidas somem e aprovação fica bloqueada até resolver pendências", () => {
  const state = {};
  views.reduce(state, "caso-aceitar:0");
  const html = views("caso/peca", state, helpers);
  assert.doesNotMatch(html, /data-action="caso-aceitar:0"/);
  assert.match(html, /disabled>Aprovar a peça/);
  assert.doesNotMatch(html, /data-action="caso-confirmar-aprovacao"/);
});
test("exportações ficam bloqueadas antes de aprovar e avisam que são simuladas", () => {
  const state = {};
  for (const action of ["caso-word","caso-pdf","caso-dossie","caso-pacote","caso-exportar-visual"]) {
    views.reduce(state, action);
    assert.match(state.caseViews.aviso, /Aprove a peça/);
  }
  for (const i of [0,1,2]) views.reduce(state, "caso-aceitar:"+i);
  views.reduce(state, "caso-remover-citacao");
  views.reduce(state, "caso-fonte-b", "Referência simulada para conferência posterior pelo advogado.");
  views.reduce(state, "caso-confirmar-aprovacao", "confirmado");
  views.reduce(state, "caso-pdf");
  assert.match(state.caseViews.aviso, /simulada/);
});
test("ações em memória e texto de usuário escapado", () => {
  const state = {};
  views.reduce(state, "caso-perguntar", "<script>alert(1)</script>");
  assert.doesNotMatch(views("caso/sofia", state, helpers), /<script>/);
  views.reduce(state, "caso-pausar");
  views.reduce(state, "caso-proxima-fala");
  assert.equal(state.caseViews.debate, 2);
  views.reduce(state, "caso-visual-mover:1");
  assert.deepEqual(state.caseViews.visual, [38,23,41,391]);
  views.reduce(state, "caso-pdf");
  assert.match(state.caseViews.aviso, /Aprove/);
});

test("AP19B-R01: a réplica reflete apenas os pedidos selecionados", () => {
  const state = {};
  const act = a => views.reduce(state, a);
  views("caso/peca", state, helpers);
  for (let i=0;i<3;i++) act("caso-pedido:"+i);
  act("caso-pedido:3");
  const replica = views("caso/peca", state, helpers).split("RÉPLICA")[1].split("</section>")[0];
  assert.match(replica, /Indenização pelos alimentos perdidos/);
  assert.doesNotMatch(replica, /Devolver o valor pago pelo refrigerador|escolher a devolução do valor pago|Indenização por dano moral|Devolver em dobro a parcela cobrada/);
  assert.match(replica, /Fonte não confirmada/);
  for (let i=0;i<3;i++) act("caso-aceitar:"+i);
  act("caso-remover-citacao");
  views.reduce(state,"caso-fonte-b","Referência simulada mantida para revisão humana posterior.");
  views.reduce(state,"caso-confirmar-aprovacao","confirmado");
  assert.equal(state.caseViews.aprovado,true);
  act("caso-pedido:0");
  assert.equal(state.caseViews.aprovado,false);
  assert.match(views("pronta",state,helpers),/ainda não aprovada/);
  const changed=views("caso/peca",state,helpers).split("RÉPLICA")[1].split("</section>")[0];
  assert.match(changed,/Devolver o valor pago pelo refrigerador/);
  assert.match(changed,/Indenização pelos alimentos perdidos/);
});

test("AP19B-R01: sem pedidos a peça não pode ser aprovada", () => {
  const state={};
  views("caso/peca",state,helpers);
  for(let i=0;i<3;i++) views.reduce(state,"caso-pedido:"+i);
  for(let i=0;i<3;i++) views.reduce(state,"caso-aceitar:"+i);
  views.reduce(state,"caso-remover-citacao");
  views.reduce(state,"caso-fonte-b","Referência simulada mantida para revisão humana posterior.");
  views.reduce(state,"caso-confirmar-aprovacao","confirmado");
  assert.equal(state.caseViews.aprovado,false);
  assert.match(views("caso/peca",state,helpers),/Nenhum pedido selecionado/);
});
