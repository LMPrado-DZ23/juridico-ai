import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync(new URL("./edition-views.js",import.meta.url),"utf8");
const listeners={};
const document={addEventListener(k,f){listeners[k]=f;},createElement(){return {set innerHTML(html){this.content={firstElementChild:{html}};}};}};
const window={document};
vm.runInNewContext(source,{window});
const render=window.DZEditionViews;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const h={esc,title:(t,s)=>"<h1>"+esc(t)+"</h1><p>"+esc(s)+"</p>",box:(t,b)=>"<section><h2>"+esc(t)+"</h2>"+b+"</section>",
  table:(heads,rows)=>"<table>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</table>",
  go:(r,l)=>'<button data-route="'+esc(r)+'">'+esc(l)+'</button>'};

test("todas as 18 rotas da prévia renderizam",()=>{
  assert.equal(render.routes.length,18);
  for(const r of render.routes) assert.match(render(r,{},h),/<h1>/,r);
  assert.equal(render("caso/peca",{},h),null);
});
test("aprovação móvel respeita o contrato de caso",()=>{
  assert.doesNotMatch(render("celular",{caseViews:{aprovado:false}},h),/data-dz-edition-action="aprovar"/);
  assert.match(render("celular",{caseViews:{aprovado:true}},h),/Aprovada/);
  assert.match(render("celular",{caseViews:{mudancas:["aceitar","recusar","aceitar"],citacaoA:true,motivoB:"A fonte precisa de conferência humana",escolhidos:[true]}},h),/data-dz-edition-action="aprovar"/);
});
test("exercício exige resposta e avaliação escapa texto",()=>{
  const state={};
  const html=render("treino/exercicio",state,h);
  const id=html.match(/data-dz-edition-view="(\d+)"/)[1];
  let result=html;
  const view={dataset:{dzEditionView:id},replaceWith(next){result=next.html;}};
  const click=key=>listeners.click({target:{closest:()=>({dataset:{dzEditionAction:key},closest:()=>view})},preventDefault(){},stopPropagation(){}});
  click("enviar");
  assert.match(result,/Escreva uma resposta/);
  listeners.input({target:{dataset:{dzEditionField:"answer"},value:"Página 23. <script> resposta fundamentada.",closest:()=>view}});
  click("enviar");
  assert.match(render("treino/avaliacao",state,h),/Atende/);
  assert.doesNotMatch(render("treino/exercicio",state,h),/<script>/);
});
test("permissões são locais e ações não usam rede nem armazenamento",()=>{
  const state={};
  const html=render("nuvem/mcp",state,h);
  const id=html.match(/data-dz-edition-view="(\d+)"/)[1];
  const view={dataset:{dzEditionView:id},replaceWith(){}};
  listeners.click({target:{closest:()=>({dataset:{dzEditionAction:"toggle:ler"},closest:()=>view})},preventDefault(){},stopPropagation(){}});
  assert.match(render("nuvem/mcp",state,h),/aria-checked="true"/);
  assert.doesNotMatch(source,/fetch\s*\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage/);
});

test("solicitação móvel só é emitida com pendências resolvidas",()=>{
  const events=[];
  window.CustomEvent=class {constructor(type,options){this.type=type;this.detail=options.detail;}};
  document.dispatchEvent=e=>events.push(e);
  const state={caseViews:{mudancas:["aceitar","recusar","aceitar"],citacaoA:true,motivoB:"A fonte precisa de conferência humana",escolhidos:[true]}};
  const html=render("celular",state,h);
  const id=html.match(/data-dz-edition-view="(\d+)"/)[1];
  const view={dataset:{dzEditionView:id},replaceWith(){}};
  const click=()=>listeners.click({target:{closest:()=>({dataset:{dzEditionAction:"aprovar"},closest:()=>view})},preventDefault(){},stopPropagation(){}});
  click();
  assert.equal(events[0].type,"dz-edition:approval-request");
  state.caseViews.citacaoA=false;
  click();
  assert.equal(events.length,1);
});

test("edição invalida envio e revisão anteriores",()=>{
  const state={};
  const html=render("treino/exercicio",state,h);
  const id=html.match(/data-dz-edition-view="(\d+)"/)[1];
  const view={dataset:{dzEditionView:id},replaceWith(){}};
  const input=value=>listeners.input({target:{dataset:{dzEditionField:"answer"},value,closest:()=>view}});
  const click=key=>listeners.click({target:{closest:()=>({dataset:{dzEditionAction:key},closest:()=>view})},preventDefault(){},stopPropagation(){}});
  input("A nota fiscal na página 23 demonstra a compra."); click("enviar"); click("revisao");
  assert.match(render("treino/avaliacao",state,h),/Revista/);
  input("");
  assert.match(render("treino/avaliacao",state,h),/Responda a um exercício/);
  click("enviar");
  assert.match(render("treino/avaliacao",state,h),/Responda a um exercício/);
});
test("aprovação rejeita justificativa e decisões inválidas",()=>{
  assert.equal(render.canApprove({mudancas:[true,true,true],citacaoA:true,motivoB:"x",escolhidos:[true]}),false);
});
