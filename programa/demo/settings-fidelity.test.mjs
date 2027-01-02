import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync(new URL("./settings-fidelity.js",import.meta.url),"utf8");
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const helpers={
  esc,
  title:(t,s)=>'<h1>'+esc(t)+'</h1><p>'+esc(s)+'</p>',
  table:(head,rows)=>'<table>'+head.map(x=>'<th>'+esc(x)+'</th>').join("")+
    rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</table>',
  go:(r,l)=>'<button data-route="'+esc(r)+'">'+esc(l)+'</button>'
};
function setup(route,state={theme:"claro"}) {
  const listeners={};
  let html="",section;
  const document={
    addEventListener(type,fn){listeners[type]=fn;},
    createElement(){
      return {set innerHTML(value){this.content={firstElementChild:makeSection(value)};}};
    }
  };
  const window={document};
  vm.runInNewContext(source,{window});
  const render=window.DZSettingsFidelity;
  function makeSection(value) {
    const id=value.match(/data-dz-settings-context="(\d+)"/)[1];
    return {
      markup:value,
      dataset:{dzSettingsContext:id},
      querySelector(sel){return sel==="[data-dz-setting-results]"?results:null;},
      querySelectorAll(){return [];},
      replaceWith(next){section=next;html=next.markup;},
    };
  }
  const results={innerHTML:""};
  function open(r) { html=render(r,state,helpers); section=makeSection(html); }
  open(route);
  return {
    render,state,open,get html(){return html;},results,
    click(key){
      const target={dataset:{dzSettingAction:key},closest:()=>section};
      listeners.click({target:{closest:()=>target},preventDefault(){}});
    },
    field(key,value,type="change"){
      listeners[type]({target:{dataset:{dzSettingField:key},value,closest:()=>section}});
    }
  };
}

test("somente as seis rotas previstas são atendidas",()=>{
  const t=setup("config/perfil");
  for(const route of ["config/perfil","config/copia","config/auditoria","config/dados","config/ajuda","config/sobre"]) {
    const html=t.render(route,t.state,helpers);
    assert.match(html,/data-dz-settings-view=/);
    assert.match(html,/<h1>/);
    assert.doesNotMatch(html,/undefined/);
  }
  for(const route of ["inicio","config/ia","config","config/perfil/outro"]) assert.equal(t.render(route,t.state,helpers),null);
});
test("preferências e cópias mudam na sessão e restauração exige confirmação",()=>{
  const t=setup("config/perfil");
  t.click("hello");
  assert.match(t.html,/aria-label="Windows Hello" aria-checked="true"/);
  t.open("config/copia");
  t.click("copiar");
  assert.match(t.html,/Cópia criada na memória/);
  t.click("automatic");
  assert.match(t.html,/aria-label="Cópia automática" aria-checked="false"/);
  t.click("restaurar");
  t.field("copia","2");
  t.click("conferir-copia");
  assert.match(t.html,/Confirmar/);
  t.click("confirmar-copia");
  assert.match(t.html,/Preferências restauradas/);
  assert.match(t.html,/aria-label="Cópia automática" aria-checked="true"/);
  t.open("config/auditoria");
  assert.match(t.html,/Restaurou preferências/);
  assert.match(t.html,/Fez a cópia de exemplo/);
});
test("exportação em memória e guarda obrigatória impedem exclusão indevida",()=>{
  const t=setup("config/dados");
  t.click("exportar");
  assert.match(t.html,/Exportação preparada na memória/);
  t.click("escolher");
  t.field("caso","b");
  t.click("conferir-caso");
  assert.match(t.html,/Exclusão bloqueada/);
  t.click("confirmar-caso");
  t.field("caso","a");
  t.click("conferir-caso");
  t.click("cancelar");
  t.click("confirmar-caso");
  t.click("escolher");
  t.field("caso","a");
  t.click("conferir-caso");
  t.click("confirmar-caso");
  t.click("exportar");
  assert.doesNotMatch(t.html,/Helena Duarte/);
  assert.match(t.html,/Carlos Mota/);
});
test("ajuda filtra sem acentos e escapa entrada ao renderizar",()=>{
  const t=setup("config/ajuda");
  t.field("ajuda","juri","input");
  assert.match(t.results.innerHTML,/Tribunal do Júri/);
  assert.doesNotMatch(t.results.innerHTML,/Como abro um caso/);
  t.field("ajuda",'<script>alert(1)</script>',"input");
  assert.match(t.results.innerHTML,/Nada encontrado/);
  t.open("config/ajuda");
  assert.match(t.html,/&lt;script&gt;/);
  assert.doesNotMatch(t.html,/<script>/);
});
test("ações fora da rota não alteram dados e instalador não é verificado ficticiamente",()=>{
  const t=setup("config/sobre");
  t.click("instalador");
  assert.match(t.html,/não é verificada nesta prévia/);
  t.click("copiar");
  t.open("config/auditoria");
  assert.doesNotMatch(t.html,/Fez a cópia de exemplo/);
  const other=t.render("config/auditoria",{},helpers);
  assert.doesNotMatch(other,/Restaurou preferências/);
});
test("módulo não usa rede nem armazenamento persistente",()=>{
  assert.doesNotMatch(source,/fetch\s*\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|sendBeacon/);
});
