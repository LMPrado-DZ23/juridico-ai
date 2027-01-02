import test from "node:test";
import assert from "node:assert/strict";
import view from "./case-list-fidelity.js";

const esc = x => String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const h = {
  esc, title:(a,b,c="")=>a+" "+b+" "+c, box:(a,b)=>a+b,
  table:(a,b)=>a.join(" ")+b.map(r=>r.join(" ")).join(" "),
  go:(r,t)=>'<button data-route="'+r+'">'+t+'</button>',
  act:(a,t)=>'<button data-action="'+a+'">'+t+'</button>'
};
const state = () => ({route:"casos",filter:"Todos",caseId:"helena",createdCases:[],
  draft:{cliente:"Helena Duarte",parte:"Loja Norte Eletro",area:"Consumidor",relato:"Relato"}});
test("fora das três telas retorna null sem modificar o estado",()=>{
  const s=state(), before=JSON.stringify(s);
  for(const r of ["inicio","caso/documentos","outro/0","outro/10","outro/1/extra","config/perfil"])
    assert.equal(view(r,s,h),null);
  assert.equal(JSON.stringify(s),before);
});
test("lista contém os dez casos e filtros preservam a navegação",()=>{
  const s=state(), all=view("casos",s,h);
  for(const id of ["helena","carlos","vila","rita","pedro","lucia","penal","ana","jose","mercado"])
    assert.ok(all.includes('data-case="'+id+'"'));
  assert.match(all,/data-route="novo"/);
  s.filter="Lendo os autos";
  const reading=view("casos",s,h);
  assert.match(reading,/data-case="vila"/);
  assert.doesNotMatch(reading,/data-case="helena"/);
  s.filter="Meus";
  assert.match(view("casos",s,h),/data-case="ana"/);
  assert.doesNotMatch(view("casos",s,h),/data-case="pedro"/);
});
test("casos criados entram na lista sem alterar o contrato",()=>{
  const s=state();
  s.createdCases.push({id:"novo-1",row:["<Cliente> contra Ré","Civil","Revisar dados","Sem prazo","0 de 0","Meus"]});
  const before=JSON.stringify(s), html=view("casos",s,h);
  assert.match(html,/data-case="novo-1"/);
  assert.match(html,/&lt;Cliente&gt;/);
  assert.equal(JSON.stringify(s),before);
  s.filter="Com prazo";
  assert.doesNotMatch(view("casos",s,h),/data-case="novo-1"/);
});
test("novo caso preserva rascunho e ações do renderer",()=>{
  const s=state(); s.draft.cliente='Ana "A" <B>';
  const html=view("novo",s,h);
  assert.match(html,/Ana &quot;A&quot; &lt;B&gt;/);
  for(const name of ["cliente","parte","area","relato"]) assert.ok(html.includes('name="'+name+'"'));
  for(const action of ["documents","drive","create-case"]) assert.ok(html.includes('data-action="'+action+'"'));
});
test("cada outro caso mostra documentos e encaminhamentos próprios",()=>{
  const sessions=["tv06","tv17","tv02","tv14","tv01","tv05","tv07","tv09","tv08"];
  sessions.forEach((session,i)=>{
    const html=view("outro/"+(i+1),state(),h);
    assert.match(html,/Documentos/);
    assert.ok(html.includes('data-route="sessao/'+session+'"'));
    assert.match(html,/data-case="helena"/);
  });
  assert.match(view("outro/6",state(),h),/Juntada fora do prazo/);
});
test("bind opcional sincroniza área somente no formulário e pode ser removido",()=>{
  const s=state(), events=new Map(), el={
    addEventListener:(k,v)=>events.set(k,v),removeEventListener:(k,v)=>{if(events.get(k)===v)events.delete(k);}
  };
  const unbind=view.bind(el,s), target={name:"area",value:"Civil",matches:()=>true};
  events.get("change")({target}); assert.equal(s.draft.area,"Consumidor");
  s.route="novo"; events.get("change")({target}); assert.equal(s.draft.area,"Civil");
  unbind(); assert.equal(events.size,0);
});
