/* AP-19g: telas da prévia de demonstração. Nenhum dado sai da memória.
 * Integração pelo orquestrador: carregar este script só na demonstração,
 * chamar DZSettingsFidelity(route, state, helpers) antes de DZOfficeViews
 * e DZSettingsFidelity.bind(app, state, helpers) após renderizar.
 * Usa card, field, actions, status-badge, setting-switch e table existentes.
 * CSS adicional é dispensável para a integração funcional.
 */
(function (root) {
  "use strict";
  const routes = new Set(["config/perfil","config/copia","config/auditoria","config/dados","config/ajuda","config/sobre"]);
  const sessions = new WeakMap();
  const contexts = new Map();
  let sequence = 0;
  let installed = false;
  const questions = [
    ["Como abro um caso?","Clique em Casos e depois em Novo caso.","novo"],
    ["Como ligo a minha IA?","Entre com a sua conta ou informe uma chave.","config/ia"],
    ["Como confirmo um prazo?","Confira a conta e confirme o prazo.","escritorio/prazos"],
    ["Como uso o meu timbre?","Escolha modelo, cor e logotipo.","timbrado"],
    ["Como treino para o júri?","Abra o Tribunal Virtual e escolha Tribunal do Júri.","tribunal"],
    ["Por que a peça está bloqueada?","Confira as citações e as mudanças pendentes.","caso/peca"],
    ["Como recupero uma cópia?","Escolha a data e confira antes de restaurar.","config/copia"]
  ];
  const normalize = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function memory(state) {
    if (!sessions.has(state)) sessions.set(state,{
      hello:false, automatic:true, copies:[{id:1,label:"Hoje, 14:05",hello:false,automatic:true}],
      selected:1, pending:"", message:"", help:"", exportText:"",
      cases:[{id:"a",name:"Helena Duarte",hold:false},{id:"b",name:"Carlos Mota",hold:true}],
      selectedCase:"", audit:[
        ["10/03, 15:12","Marina Reis","Exportou uma peça","Rita Campos"],
        ["10/03, 14:20","Rafael Lima","Entrou no debate","Pedro Alves"],
        ["10/03, 09:01","Programa","Fez a cópia de segurança","Este computador"]
      ]
    });
    return sessions.get(state);
  }
  function log(m,action,where="Este computador") {
    m.audit.unshift(["Agora","Marina Reis",action,where]);
  }
  function view(route,state,h,id) {
    const m=memory(state), E=h.esc;
    const button=(key,label,primary=false)=>'<button type="button" class="'+(primary?"btn-primary":"btn-secondary")+'" data-dz-setting-action="'+E(key)+'">'+E(label)+'</button>';
    const badge=(label)=>'<span class="status-badge success">✓ '+E(label)+'</span>';
    const row=(label,desc,control="")=>'<div class="settings-fidelity-row"><div><strong>'+E(label)+'</strong><p>'+E(desc)+'</p></div>'+control+'</div>';
    const toggle=(key,label,on)=>'<button type="button" class="setting-switch" role="switch" aria-label="'+E(label)+'" aria-checked="'+on+'" data-dz-setting-action="'+key+'"></button>';
    const box=(body)=>'<section class="card">'+body+'</section>';
    const actions=(...items)=>'<div class="actions">'+items.join("")+'</div>';
    const notice='<p role="status" aria-live="polite">'+E(m.message)+'</p>';
    const confirm=(key,description)=>'<section class="card"><p>'+E(description)+'</p>'+actions(button(key,"Confirmar"),button("cancelar","Cancelar"))+'</section>';
    const select=(key,label,options,selected)=>'<label class="field"><span>'+E(label)+'</span><select data-dz-setting-field="'+key+'">'+options.map(([v,t])=>'<option value="'+E(v)+'" '+(String(selected)===String(v)?"selected":"")+'>'+E(t)+'</option>').join("")+'</select></label>';
    let title="",sub="",body="";
    if(route==="config/perfil") {
      title="Perfil e segurança";
      body=box(row("Senha","Trocada em 01/03/2027",button("senha","Trocar"))+
        row("Segundo fator","Aplicativo no celular",badge("Ligado"))+
        row("Windows Hello","Rosto ou digital",toggle("hello","Windows Hello",m.hello))+
        row("Tema escuro","Descansa a vista à noite",'<button type="button" class="setting-switch" role="switch" aria-label="Tema escuro" aria-checked="'+(state.theme==="escuro")+'" data-action="theme"></button>'));
      if(m.pending==="senha") body+=box('<p>A troca de senha exige a senha atual e o segundo fator no programa real. Esta prévia não recebe senhas.</p>'+button("cancelar","Fechar"));
    } else if(route==="config/copia") {
      title="Cópia de segurança";
      sub="Última cópia de exemplo: "+m.copies[0].label+".";
      body=actions(button("copiar","Copiar agora",true))+box(
        row("A cada 4 horas","Enquanto o programa está aberto",toggle("automatic","Cópia automática",m.automatic))+
        row("Disco externo","Destino de exemplo fora deste computador",badge("Ligado"))+
        row("Restaurar uma cópia","Mostra o que volta antes de trocar qualquer coisa",button("restaurar","Restaurar")));
      if(m.pending==="restaurar") body+=box(select("copia","Cópia de exemplo",m.copies.map(c=>[c.id,c.label]),m.selected)+
        actions(button("conferir-copia","Conferir"),button("cancelar","Cancelar")));
      if(m.pending==="confirmar-copia") body+=confirm("confirmar-copia","A cópia selecionada restaura as preferências da demonstração. Uma cópia do estado atual será criada primeiro.");
    } else if(route==="config/auditoria") {
      title="Auditoria"; sub="Registro das ações desta demonstração.";
      body=h.table(["Quando","Quem","O que fez","Onde"],m.audit.map(r=>r.map(E)));
    } else if(route==="config/dados") {
      title="Meus dados"; sub="Seus casos são seus, e saem do programa quando você quiser.";
      body=box(row("Exportar todos os casos","Confira os dados de exemplo em formato JSON",button("exportar","Exportar"))+
        row("Eliminar um caso","Mostra o que vai sumir e pede confirmação",button("escolher","Escolher caso")));
      if(m.exportText) body+=box('<h2>Exportação preparada na memória</h2><pre>'+E(m.exportText)+'</pre>'+button("fechar-exportacao","Fechar"));
      if(m.pending==="caso") body+=box((m.cases.length?select("caso","Caso de exemplo",m.cases.map(c=>[c.id,c.name+(c.hold?" · Guarda obrigatória":"")]),m.selectedCase):'<p>Nenhum caso disponível.</p>')+
        actions(...(m.cases.length?[button("conferir-caso","Conferir")]:[]),button("cancelar","Cancelar")));
      if(m.pending==="confirmar-caso") body+=confirm("confirmar-caso","O caso de exemplo será removido desta sessão. Confirme para continuar.");
    } else if(route==="config/ajuda") {
      title="Ajuda";
      body='<label class="field"><span>O que você precisa?</span><input type="search" data-dz-setting-field="ajuda" placeholder="Exemplo: prazo, timbre, júri" value="'+E(m.help)+'"></label>'+
        '<section class="card" data-dz-setting-results>'+results(m.help,h)+'</section>';
    } else if(route==="config/sobre") {
      title="Sobre o programa";
      body=box(row("DZ23 Jurídico.IA","Versão 1.0.0, exemplo. Gratuito.",badge("Ativado"))+
        row("Conferir o instalador","Diz se o arquivo instalado é o original",button("instalador","Conferir"))+
        row("Licença do DZ23","A definir pelo dono do projeto")+
        row("Créditos","Base Mike, de Open Legal Products, com licença MIT"));
    }
    return '<section data-dz-settings-view="'+E(route)+'" data-dz-settings-context="'+id+'">'+h.title(title,sub)+body+notice+'</section>';
  }
  function results(query,h) {
    const q=normalize(query.trim());
    const matches=questions.filter(row=>normalize(row.join(" ")).includes(q));
    return matches.length?matches.map(([title,desc,route])=>'<div class="settings-fidelity-row"><div><strong>'+h.esc(title)+'</strong><p>'+h.esc(desc)+'</p></div>'+h.go(route,"Abrir","btn-secondary")+'</div>').join(""):
      '<p>Nada encontrado. Tente outra palavra.</p>';
  }
  function change(m,key,value) {
    if(key==="ajuda") m.help=String(value);
    if(key==="copia" && m.copies.some(c=>String(c.id)===String(value))) m.selected=Number(value);
    if(key==="caso" && m.cases.some(c=>c.id===value)) m.selectedCase=value;
  }
  const allowed = {
    "config/perfil":["senha","hello","cancelar"],
    "config/copia":["copiar","automatic","restaurar","conferir-copia","confirmar-copia","cancelar"],
    "config/dados":["exportar","fechar-exportacao","escolher","conferir-caso","confirmar-caso","cancelar"],
    "config/sobre":["instalador"]
  };
  function action(key,state,route) {
    if(!allowed[route]?.includes(key)) return;
    const m=memory(state);
    m.message="";
    switch(key) {
      case "senha": m.pending="senha"; break;
      case "hello": m.hello=!m.hello; log(m,"Alterou Windows Hello na prévia"); break;
      case "automatic": m.automatic=!m.automatic; log(m,"Alterou a cópia automática na prévia"); break;
      case "copiar": {
        const id=Math.max(...m.copies.map(c=>c.id))+1;
        m.copies.unshift({id,label:"Agora · cópia "+id,hello:m.hello,automatic:m.automatic});
        m.selected=id; log(m,"Fez a cópia de exemplo"); m.message="Cópia criada na memória."; break;
      }
      case "restaurar": m.pending="restaurar"; m.selected=m.copies[0].id; break;
      case "conferir-copia": if(m.copies.some(c=>c.id===m.selected)) m.pending="confirmar-copia"; break;
      case "confirmar-copia": {
        if(m.pending!=="confirmar-copia") break;
        const c=m.copies.find(x=>x.id===m.selected);
        if(!c) break;
        const id=Math.max(...m.copies.map(x=>x.id))+1;
        m.copies.unshift({id,label:"Antes da restauração · cópia "+id,hello:m.hello,automatic:m.automatic});
        m.hello=c.hello; m.automatic=c.automatic; m.pending="";
        log(m,"Restaurou preferências de exemplo"); m.message="Preferências restauradas na memória."; break;
      }
      case "exportar":
        m.exportText=JSON.stringify(m.cases.map(({id,name})=>({id,nome:name})),null,2);
        log(m,"Preparou exportação de exemplo"); m.message="Exportação disponível abaixo nesta sessão."; break;
      case "fechar-exportacao": m.exportText=""; break;
      case "escolher": m.pending="caso"; m.selectedCase=m.cases[0]?.id||""; break;
      case "conferir-caso": {
        const c=m.cases.find(x=>x.id===m.selectedCase);
        if(m.pending!=="caso" || !c) break;
        if(c.hold) { m.message="Exclusão bloqueada por guarda obrigatória."; break; }
        m.pending="confirmar-caso"; break;
      }
      case "confirmar-caso": {
        const c=m.cases.find(x=>x.id===m.selectedCase);
        if(m.pending!=="confirmar-caso" || !c || c.hold) break;
        m.cases=m.cases.filter(x=>x!==c); m.exportText=""; m.pending="";
        log(m,"Eliminou um caso de exemplo"); m.message="Caso de exemplo removido da memória."; break;
      }
      case "cancelar": m.pending=""; break;
      case "instalador": m.message="A assinatura do instalador não é verificada nesta prévia."; break;
    }
  }
  function install() {
    if(installed || !root.document) return;
    installed=true;
    root.document.addEventListener("input",event=>{
      const el=event.target, key=el.dataset?.dzSettingField;
      const section=el.closest?.("[data-dz-settings-context]");
      const ctx=contexts.get(section?.dataset.dzSettingsContext);
      if(!key || !ctx) return;
      change(memory(ctx.state),key,el.value);
      if(key==="ajuda") {
        const target=section.querySelector("[data-dz-setting-results]");
        if(target) target.innerHTML=results(el.value,ctx.h);
      }
    },true);
    root.document.addEventListener("change",event=>{
      const el=event.target, section=el.closest?.("[data-dz-settings-context]");
      const ctx=contexts.get(section?.dataset.dzSettingsContext);
      if(ctx && el.dataset?.dzSettingField) change(memory(ctx.state),el.dataset.dzSettingField,el.value);
    },true);
    root.document.addEventListener("click",event=>{
      const el=event.target.closest?.("[data-dz-setting-action]");
      const section=el?.closest("[data-dz-settings-context]");
      const ctx=contexts.get(section?.dataset.dzSettingsContext);
      if(!ctx) return;
      event.preventDefault();
      const key=el.dataset.dzSettingAction;
      action(key,ctx.state,ctx.route);
      const template=root.document.createElement("template");
      template.innerHTML=view(ctx.route,ctx.state,ctx.h,section.dataset.dzSettingsContext);
      const next=template.content.firstElementChild;
      if(next) {
        section.replaceWith(next);
        const target=Array.from(next.querySelectorAll("[data-dz-setting-action]")).find(b=>b.dataset.dzSettingAction===key);
        if(target) target.focus();
        else { const heading=next.querySelector("h1"); if(heading) { heading.tabIndex=-1; heading.focus(); } }
      }
    },true);
  }
  function render(route,state,helpers) {
    if(!routes.has(route)) return null;
    install();
    const id=String(++sequence);
    contexts.set(id,{route,state,h:helpers});
    if(contexts.size>100) contexts.delete(contexts.keys().next().value);
    return view(route,state,helpers,id);
  }
  render.bind=function(container,state,helpers) {
    install();
    const section=container.querySelector("[data-dz-settings-context]");
    if(section && !contexts.has(section.dataset.dzSettingsContext))
      contexts.set(section.dataset.dzSettingsContext,{route:section.dataset.dzSettingsView,state,h:helpers});
  };
  render.routes=Array.from(routes);
  root.DZSettingsFidelity=render;
})(typeof window!=="undefined"?window:globalThis);
