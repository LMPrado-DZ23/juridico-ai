import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const files = ["tribunal-data.js", "tribunal-views.js"].map(f => readFileSync(new URL(f, import.meta.url), "utf8"));
function setup() {
  const handlers = {};
  const document = { addEventListener: (name, fn) => { (handlers[name] ||= []).push(fn); } };
  const context = vm.createContext({ window: { print() {} }, document });
  files.forEach(src => vm.runInContext(src, context));
  const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;").replaceAll(">","&gt;").replaceAll("'","&#39;");
  const h = {
    esc, title: (a,b,c) => a+b+c, box: (a,b) => a+b,
    table: (head,rows) => head.join("")+rows.map(r=>r.join("")).join(""),
    go: (route,label) => '<a href="'+esc(route)+'">'+esc(label)+'</a>',
    act: () => "", page: () => ""
  };
  const state = {caseId:"helena",route:"tribunal"};
  const view = route => context.window.DZTribunalViews(route, state, h);
  function root(route) {
    const el = { dataset: { dzTvRoot: route }, innerHTML: view(route), fields: {} };
    el.querySelector = selector => el.fields[selector] || null;
    return el;
  }
  function click(root, action, value="") {
    const el = { dataset: { dzTv: action, value }, closest: () => root };
    const event = { target: { closest: () => el }, preventDefault() {}, stopPropagation() {} };
    handlers.click.forEach(fn => fn(event));
  }
  function check(root, i) {
    const el = { dataset: { dzTvCheck: String(i) }, checked: true, matches: () => true, closest: () => root };
    handlers.change.forEach(fn => fn({target:el}));
  }
  function input(root,id,value) {
    const el={id,value,closest:()=>root};
    handlers.input.forEach(fn=>fn({target:el}));
  }
  return { view, root, click, check, input, state, data: context.window.DZTribunalDados };
}
for (let i=1; i<=17; i++) {
  const id = "tv"+String(i).padStart(2,"0");
  test(id+" preparation, phases, review and minutes", () => {
    const {view,root,click,check,data} = setup();
    const r = data.ritos[i-1], el = root("sessao/"+id);
    assert.equal(r.id,id);
    assert.match(view("ata/"+id), /ainda nao terminou|ainda n\u00e3o terminou/i);
    click(el,"iniciar");
    assert.match(el.innerHTML,/checkbox/);
    for(let k=0;k<3;k++) check(el,k);
    click(el,"iniciar");
    click(el,"pausar");
    click(el,"avancar");
    assert.match(el.innerHTML,/Pausada/);
    click(el,"pausar");
    for(let k=0;k<r.fases.length;k++) {
      if(id==="tv05" && k===0) { click(el,"avancar"); click(el,"juri-documentos"); }
      if(id==="tv05" && k===5) { click(el,"avancar"); click(el,"juri-quesitos"); }
      click(el,"avancar");
    }
    click(el,"confirmar");
    assert.match(view("ata/"+id),/ainda n\u00e3o terminou/i);
    click(el,"auditar");
    click(el,"confirmar");
    assert.match(view("ata/"+id),/ATA SIMULADA/);
  });
}
for(let i=1;i<=50;i++) test("area/"+i+" has specific details", () => {
  const {view} = setup();
  const html = view("area/"+i);
  for(const label of ["Trabalho","Pe\u00e7as e regras","Provas e cuidados","Sess\u00f5es do Tribunal Virtual"]) assert.ok(html.includes(label));
});
test("question safeguards, branch history and unhandled routes", () => {
  const {root,click,check,view} = setup();
  assert.equal(view("casos"),null);
  assert.equal(view("area/51"),null);
  const q=root("sessao/tv16");
  click(q,"exemplo","3"); assert.match(q.innerHTML,/Induz a resposta/);
  click(q,"exemplo","4"); assert.match(q.innerHTML,/Recusado/);
  const el=root("sessao/tv05");
  for(let k=0;k<3;k++) check(el,k);
  click(el,"iniciar"); click(el,"avancar");
  assert.match(el.innerHTML,/Confira a anteced\u00eancia/);
  click(el,"juri-documentos"); click(el,"avancar"); click(el,"voltar");
  assert.match(el.innerHTML,/Caminhos guardados/);
});

test("C-01 sessions are isolated by case and rite", () => {
  const {state,view,root,click,check}=setup();
  const first=root("sessao/tv01");
  for(let i=0;i<3;i++) check(first,i);
  click(first,"iniciar");
  state.route="caso/tribunal";
  assert.match(view("caso/tribunal"),/Antes de começar/);
  const helena=root("caso/tribunal");
  for(let i=0;i<3;i++) check(helena,i);
  click(helena,"iniciar");
  state.route="tribunal";
  assert.match(view("sessao/tv01"),/Fase atual/);
  state.route="caso/tribunal";
  state.caseId="carlos";
  assert.match(view("caso/tribunal"),/Antes de começar/);
  state.route="sessao/tv01";
  assert.match(view("sessao/tv01"),/Fase atual/);
  const second=root("sessao/tv01");
  click(second,"iniciar");
  assert.match(second.innerHTML,/Confira os três itens/);
  state.caseId="helena";
  state.route="caso/tribunal";
  assert.match(view("caso/tribunal"),/Fase atual/);
  assert.match(view("sessao/tv02"),/Antes de começar/);
});

test("C-02 minutes retain annotated identifiers and references", () => {
  const {view,root,click,check,data}=setup();
  const el=root("sessao/tv17");
  for(let i=0;i<3;i++) check(el,i);
  click(el,"iniciar");
  click(el,"achado","Quesito 4 · fls. 8");
  click(el,"achado","Método · fls. 6");
  click(el,"achado","Quesito 4 · fls. 8");
  for(let i=0;i<data.ritos[16].fases.length;i++) click(el,"avancar");
  click(el,"auditar"); click(el,"confirmar");
  const ata=view("ata/tv17");
  for(const text of ["tv17-quesito-4","fls. 8","tv17-metodo","fls. 6"]) assert.ok(ata.includes(text));
  assert.equal(ata.split("tv17-quesito-4").length-1,1);
});

test("C-03 draft survives pause and resume without becoming a recorded statement", () => {
  const {view,root,click,check,input}=setup();
  const el=root("sessao/tv01");
  for(let i=0;i<3;i++) check(el,i);
  click(el,"iniciar");
  input(el,"dz-tv-fala","Rascunho de fala");
  click(el,"pausar"); click(el,"pausar");
  assert.match(el.innerHTML,/Rascunho de fala/);
  assert.match(view("ata/tv01"),/ainda não terminou/);
});
