import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync(new URL("./office-views.js",import.meta.url),"utf8");
const listeners={};
const document={addEventListener(type,fn){listeners[type]=fn;}};
const window={document,CustomEvent:class { constructor(type,options){this.type=type;Object.assign(this,options);} }};
vm.runInNewContext(source,{window,URL});
const render=window.DZOfficeViews;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const helpers={
  esc,
  title:(t,s,a="")=>"<h1>"+esc(t)+"</h1><p>"+esc(s)+"</p>"+a,
  box:(t,b)=>"<section><h2>"+esc(t)+"</h2>"+b+"</section>",
  table:(h,rows)=>"<table><thead>"+h.map(x=>"<th>"+esc(x)+"</th>").join("")+"</thead><tbody>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</tbody></table>",
  go:(r,l)=>'<button data-route="'+esc(r)+'">'+esc(l)+"</button>",
  act:()=>"",page:()=> ""
};

test("rotas previstas renderizam e rotas alheias ficam para o próximo módulo",()=>{
  const state={};
  for(const route of render.routes){
    const html=render(route,state,helpers);
    assert.ok(html.includes("data-dz-office-view="),route);
    assert.ok(html.includes("<h1>"),route);
    assert.ok(!html.includes("undefined"),route);
  }
  for(const route of ["inicio","caso/peca","tribunal","config/inexistente"]) assert.equal(render(route,state,helpers),null);
});
test("rotas do lote e seções são oferecidas ao orquestrador",()=>{
  for(const route of ["biblioteca","tabela","estudio","timbrado","roteiros","contratos/analise","contratos/versoes","contratos/clausulas","contratos/parecer","contratos/vigencia","regras","aprovacoes","pronta","avisos","escritorio/prazos","config/servidor","config/ia","config/dados"]) assert.ok(render.routes.includes(route),route);
});
test("aprovação controla a apresentação de exportação",()=>{
  assert.match(render("pronta",{},helpers),/Peça ainda não aprovada/);
  assert.match(render("pronta",{caseViews:{aprovado:true}},helpers),/Gerar Word/);
});
test("controles possuem namespace próprio e não dependem de rede ou armazenamento",()=>{
  assert.match(render("tabela",{},helpers),/data-dz-office-action/);
  assert.match(render("config/integracoes",{},helpers),/role="switch"/);
  assert.deepEqual(Object.keys(listeners).sort(),["change","click","input"]);
  assert.doesNotMatch(source,/fetch\s*\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|sendBeacon/);
});
test("valores editados são escapados ao renderizar",()=>{
  const state={};
  const html=render("timbrado",state,helpers);
  const id=html.match(/data-dz-office-context="(\d+)"/)[1];
  listeners.input({target:{dataset:{dzOfficeField:"nome"},value:"<script>alert(1)</script>",closest:()=>({dataset:{dzOfficeContext:id},querySelector:()=>null,querySelectorAll:()=>[]})}});
  const next=render("timbrado",state,helpers);
  assert.match(next,/&lt;script&gt;/);
  assert.doesNotMatch(next,/<script>/);
});

test("exportação exige aprovação do contrato de caso",()=>{
  for(const state of [{aprov:true},{approved:true},{caseViews:{aprovado:false}},{caseViews:{aprovado:"true"}}]) assert.match(render("pronta",state,helpers),/Peça ainda não aprovada/);
});

function mounted(route,state={}) {
  const focus={action:null};
  let dispatched=null;
  let html=render(route,state,helpers);
  const id=html.match(/data-dz-office-context="(\d+)"/)[1];
  const paper={style:{},dataset:{},heading:{style:{}},querySelector(){return this.heading;}};
  const view={
    dataset:{dzOfficeContext:id},
    querySelectorAll(){return [];},
    dispatchEvent(e){dispatched=e;},
    querySelector(sel){return sel==="[data-dz-office-paper]"?paper:paper.heading;},
    replaceWith(next){html=next.html;}
  };
  document.createElement=()=>({
    set innerHTML(value){const actions=[...value.matchAll(/data-dz-office-action="([^"]+)"/g)].map(m=>({
        dataset:{dzOfficeAction:m[1]},focus(){focus.action=m[1];}
      }));
      this.content={firstElementChild:{html:value,querySelectorAll:()=>actions,querySelector:()=>null}};}
  });
  return {
    paper, focus, get dispatched(){return dispatched;}, get html(){return html;},
    field(key,value,event="input"){
      listeners[event]({target:{dataset:{dzOfficeField:key},value,closest:()=>view}});
    },
    click(key){
      const target={dataset:{dzOfficeAction:route+"|"+key},closest:()=>view};
      listeners.click({target:{closest:()=>target},preventDefault(){},stopPropagation(){}});
    }
  };
}
test("B-04: ações do timbre mostram avisos específicos",()=>{
  const ui=mounted("timbrado");
  for(const [key,text] of [
    ["timbre-word","arquivo Word que você pode editar"],
    ["timbre-padrao","passa a valer para todo o escritório"],
    ["timbre-importar","usar o timbre que o escritório já tem"]
  ]) {
    ui.click(key);
    assert.ok(ui.html.includes(text),key);
    assert.ok(!ui.html.includes("Ação ilustrativa"),key);
  }
});
test("D-01: modelo e cor atualizam a prévia imediatamente",()=>{
  const ui=mounted("timbrado");
  ui.field("modelo","Cabeçalho cheio","change");
  assert.equal(ui.paper.dataset.modelo,"Cabeçalho cheio");
  assert.equal(ui.paper.style.borderTop,"12px solid");
  ui.field("cor","#17633f");
  assert.equal(ui.paper.style.borderColor,"#17633f");
  assert.equal(ui.paper.heading.style.color,"#17633f");
  ui.field("modelo","Moldura");
  assert.equal(ui.paper.style.borderRight,"2px solid");
});
test("D-02: os cinco itens encerram o caso apenas quando completos",()=>{
  const ui=mounted("escritorio/encerramento");
  for(let i=0;i<4;i++) ui.click("item"+i);
  assert.match(ui.html,/4 de 5 prontos/);
  assert.doesNotMatch(ui.html,/Tudo pronto. O caso pode ser encerrado/);
  ui.click("item4");
  assert.match(ui.html,/Tudo pronto. O caso pode ser encerrado/);
});

test("D-R01: conflito bloqueia mesmo com tentativa direta de autorizar",()=>{
  const ui=mounted("config/escritorios");
  ui.click("autorizar:parceiro");
  assert.match(ui.html,/Autoriza\u00e7\u00e3o bloqueada/);
  ui.click("checar:conflito");
  assert.match(ui.html,/Conflito encontrado. Acesso bloqueado/);
  assert.doesNotMatch(ui.html,/config\/escritorios\|autorizar:conflito/);
  ui.click("autorizar:conflito");
  assert.doesNotMatch(ui.html,/Acesso de exemplo autorizado/);
  ui.click("checar:parceiro");
  ui.click("autorizar:parceiro");
  assert.match(ui.html,/Acesso de exemplo autorizado/);
});

test("D-R02: rotas espec\u00edficas e a sess\u00e3o de sustenta\u00e7\u00e3o",()=>{
  assert.match(render("escritorio/impacto",{},helpers),/Criar tarefas/);
  assert.match(render("escritorio/gestao",{},helpers),/Hist\u00f3rico de sucesso/);
  assert.match(render("escritorio/sustentacao",{},helpers),/sessao\/tv14/i);
});

test("D-R03: logotipo, assinatura, rodap\u00e9 e impress\u00e3o",()=>{
  const html=render("timbrado",{},helpers);
  for(const token of ['type="file"','data-paper-field="adv"','data-paper-field="oab"','data-paper-field="mail"','timbre-imprimir']) assert.ok(html.includes(token),token);
});

test("D-R04: estado local e evento propag\u00e1vel preservam o rascunho",()=>{
  const state={mode:"servidor",draft:{cliente:"Exemplo"}};
  const ui=mounted("config/servidor",state);
  ui.click("local");
  assert.equal(state.mode,"local");
  assert.equal(state.draft.cliente,"Exemplo");
  assert.equal(ui.dispatched.type,"dz-office:local");
  assert.equal(ui.dispatched.bubbles,true);
});

test("D-R05: interruptores t\u00eam nome espec\u00edfico",()=>{
  const html=render("config/integracoes",{},helpers);
  assert.match(html,/role="switch" aria-checked="false" aria-label="Google Drive"/);
});

test("D-R06: foco volta ao controle equivalente ap\u00f3s substituir a se\u00e7\u00e3o",()=>{
  const ui=mounted("escritorio/encerramento");
  ui.click("item0");
  assert.equal(ui.focus.action,"escritorio/encerramento|item0");
});

test("D-R01: barreira do cliente conflitante pode ser ligada",()=>{
  const ui=mounted("escritorio/barreira");
  ui.click("barreira");
  assert.match(ui.html,/Barreira ligada. Acesso da equipe bloqueado/);
});
