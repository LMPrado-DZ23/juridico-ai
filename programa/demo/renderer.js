(() => {
  "use strict";
  const menu = [
    ["inicio","Sofia","spark"],["casos","Casos","folder"],["tribunal","Tribunal Virtual","scale"],
    ["areas","Áreas do Direito","grid"],["biblioteca","Biblioteca","book"],["tabela","Revisão em tabela","table"],
    ["estudio","Estúdio","pen"],["timbrado","Papel timbrado","file"],["roteiros","Roteiros","list"],
    ["contratos","Contratos e pareceres","file"],["regras","Regras de negociação","list"],["busca","Buscar em tudo","search"],
    ["|","Do escritório"],["aprovacoes","Aprovações","check"],["escritorio/prazos","Rotina do escritório","calendar"],
    ["|","Casos recentes"],["caso/documentos","Helena Duarte","folder"],["exemplo/juri","Júri de exemplo","folder"],["exemplo/trabalhista","Trabalhista de exemplo","folder"],
    ["|","Outras edições"],["nuvem/acesso","Nuvem","cloud"],["celular","Celular","phone"],
    ["empresa/carteira","Empresarial","building"],["treino/trilhas","Treinamento","book"],
    ["|","Primeiro uso"],["ativar","Primeiro uso","key"],["avisos","Quando algo dá errado","info"]
  ];
  const groups = [
    ["Autos",[["documentos","Documentos"],["sofia","Sofia"],["inventario","Inventário"],["capa","Capa do processo"],["midia","Áudio, vídeo e conversas"],["custodia","Cadeia de custódia"],["memoria","Memória"],["auxiliares","Auxiliares da Sofia"]]],
    ["Análise",[["provas","Provas"],["angulos","Ângulos"],["contestado","Pontos contestados"],["nulidades","Nulidades"],["prescricao","Prescrição"],["documental","Análise documental"],["tabela","Revisão em tabela"]]],
    ["Estratégia",[["quadro","Quadro estratégico"],["debate","Debate"],["simulacao","Simulação do processo"],["tribunal","Tribunal Virtual"]]],
    ["Pedidos e peça",[["pedidos","Pedidos"],["peca","Peça"],["evidencia","Conferência de evidências"],["visual","Documento visual"]]]
  ];
  const config = [["ia","Contas de IA"],["modelos","Modelos e gastos"],["integracoes","Integrações"],["pessoas","Pessoas e papéis"],["conectados","Programas conectados"],["perfil","Perfil e segurança"],["copia","Cópia de segurança"],["auditoria","Auditoria"],["atualizacao","Atualização"],["dados","Meus dados"],["sobre","Sobre o programa"],["custo","Custo de um processo"],["contas","Contas e computadores"],["sigilo","Travas de sigilo"],["roubo","Se roubarem o computador"],["escritorios","Outro escritório"],["servidor","Servidor do escritório"],["livre","Livre para usar"],["word","Suplemento do Word"],["ferramentas","Ferramentas extras"],["ajuda","Ajuda"]];
  const names = new Map(menu.filter(x=>x[0]!=="|").map(x=>[x[0],x[1]]));
  groups.forEach(g=>g[1].forEach(x=>names.set("caso/"+x[0],x[1])));
  config.forEach(x=>names.set("config/"+x[0],x[1]));
  [["caso/memoria","Memória do caso"],["caso/capa","Capa do caso"],["caso/midia","Áudio, vídeo e transcrição"],["caso/custodia","Cadeia de custódia"],["caso/auxiliares","Auxiliares da Sofia"],["novo","Novo caso"],["conversa","Sofia"],["pronta","Peça pronta"]].forEach(x=>names.set(...x));
  window.DZTribunalViews.routes.forEach(([r,t])=>names.set(r,t));
  window.DZOfficeViews.routes.forEach(r=>{
    if(!names.has(r)) names.set(r,r.split("/").at(-1).replace(/-/g," "));
  });
  window.DZEditionViews.routes.forEach(r=>{
    const labels={
      "nuvem/acesso":"Usar de qualquer lugar","nuvem/portal":"Portal do cliente","nuvem/entrada":"Entrada com conta externa",
      "nuvem/mcp":"Outros assistentes","nuvem/cota":"IA do escritório","empresa/carteira":"Carteira e massa",
      "empresa/contratos":"Contratos e alçada","empresa/provisoes":"Provisões","empresa/riscos":"Riscos e auditorias",
      "empresa/terceirizados":"Escritórios terceirizados","empresa/indicadores":"Indicadores","empresa/alcadas":"Aprovações e alçadas",
      "treino/trilhas":"Trilhas","treino/exercicio":"Exercício","treino/avaliacao":"Avaliação","treino/etica":"Ética e armadilhas","treino/casos":"Casos inventados"
    };
    if(labels[r]) names.set(r,labels[r]);
  });
  const paths = {
    spark:"M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z",
    folder:"M3 7V5h7l2 3h9v11H3z", scale:"M12 3v17M6 20h12M4 8h16M6 8l-3 7h6zM18 8l-3 7h6z",
    grid:"M3 3h8v8H3zM14 3h7v8h-7zM3 14h8v7H3zM14 14h7v7h-7z",
    book:"M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14",
    table:"M3 4h18v16H3zM3 9h18M10 9v11",pen:"M4 20l4-1 12-12-4-4L4 15zM13 6l5 5",
    file:"M5 3h10l5 5v13H5zM14 3v6h6M8 13h9M8 17h7",
    list:"M8 6h13M8 12h13M8 18h13M3 6h2M3 12h2M3 18h2",
    search:"M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    check:"M4 12l5 5L20 6",calendar:"M3 6h18v15H3zM7 3v5M17 3v5M3 11h18",
    cloud:"M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z",
    phone:"M7 2h10v20H7zM10 18h4",building:"M4 21V5h12v16M16 10h5v11M7 8h5M7 12h5M7 16h5",
    key:"M14 11a5 5 0 1 0-4 4l-7 7v-5l6-6M17 7h.1",
    info:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7h.1",
    settings:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3",
    menu:"M3 6h18M3 12h18M3 18h18",moon:"M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12",
    sun:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3",
    send:"M4 12h16M13 5l7 7-7 7", plus:"M12 4v16M4 12h16"
  };
  // Ícones de traço usados na navegação da demonstração.
  Object.assign(paths, {
    spark:"M4 5h16v11H9l-5 4z", folder:"M3 7h6l2 2h10v10H3z",
    scale:"M12 4v16M6 8h12M6 8l-3 7h6zM18 8l-3 7h6zM8 20h8",
    grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    book:"M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 14",
    table:"M4 5h16v14H4zM4 10h16M10 5v14", pen:"M4 20h16M6 16l1-4 9-9 3 3-9 9z",
    file:"M6 3h12v18H6zM9 7h6M9 12h6M9 15h4",
    settings:"M4 7h10M18 7h2M4 17h6M10 17h10M14 5v4M8 15v4",
    menu:"M4 5h16v14H4zM9 5v14", search:"M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4"
  });
  const icon = name => '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[name]||paths.file)+'"/></svg>';
  const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const state = {route:"inicio",theme:"claro",collapsed:false,search:false,documentPage:null,filter:"Todos",messages:[],notice:"",server:"",mode:"local",initialized:false,approved:false,caseId:"helena",tribunalCaseContext:false,draft:{cliente:"Helena Duarte",parte:"Loja Norte Eletro",area:"Consumidor",relato:"Refrigerador com defeito, dois consertos sem solução."},created:null};
  state.caseViews=window.DZCaseViews.initial();
  state.settings={};
  state.createdCases=[];
  const app = document.querySelector("#app");
  const messageDrafts = new Map();
  const go = (route,label,cls="") => '<button type="button" class="'+cls+'" data-route="'+esc(route)+'">'+esc(label||names.get(route)||route)+'</button>';
  const act = (action,label,cls="") => '<button type="button" class="'+cls+'" data-action="'+action+'">'+label+'</button>';
  const current = r => state.route===r || (["nuvem/acesso","empresa/carteira","treino/trilhas"].includes(r)&&r.split("/")[0]===state.route.split("/")[0]) || (r==="inicio"&&state.route==="conversa") || (r==="caso/documentos"&&state.route.startsWith("caso/")) || (r==="config/ia"&&state.route.startsWith("config/"));
  function sidebar() {
    const logo = state.theme==="claro"?"logo-claro.png":"logo-escuro.png";
    return '<aside class="sidebar '+(state.collapsed?"collapsed":"")+'"><div class="brand"><img src="'+logo+'" alt="DZ23 Jurídico.IA">'+
      '<button type="button" class="icon-button menu-toggle" data-action="menu" aria-label="'+(state.collapsed?"Abrir menu":"Recolher menu")+'" aria-expanded="'+(!state.collapsed)+'">'+icon("menu")+'</button></div><nav class="nav" aria-label="Menu principal">'+menu.map(([r,t,i])=>
      r==="|" ? '<div class="nav-group">'+esc(t)+'</div>' :
      '<button class="nav-item '+(current(r)?"active":"")+'" data-route="'+r+'" aria-label="'+esc(t)+'" title="'+esc(t)+'" '+(current(r)?'aria-current="page"':"")+'>'+icon(i)+'<span>'+esc(t)+'</span>'+(r==="aprovacoes"?'<b>'+(state.caseViews.aprovado?1:2)+'</b>':"")+'</button>'
    ).join("")+'</nav><button class="nav-item settings '+(current("config/ia")?"active":"")+'" data-route="config/ia" title="Configurações">'+icon("settings")+'<span>Configurações</span></button></aside>';
  }
  function tabs() {
    let list, heading="";
    if(state.route.startsWith("caso/")) {
      const group=groups.find(g=>g[1].some(x=>"caso/"+x[0]===state.route))||groups[0];
      heading='<div class="tabbar tab-groups">'+groups.map(g=>go("caso/"+g[1][0][0],g[0],"tab "+(g===group?"active":""))).join("")+'</div>';
      list=group[1].map(x=>["caso/"+x[0],x[1]]);
    } else if(state.route.startsWith("config/")) return "";
    else return "";
    return heading+'<nav class="tabbar" aria-label="Partes da tela">'+list.map(([r,t])=>'<button type="button" class="tab '+(r===state.route?"active":"")+'" data-route="'+esc(r)+'" '+(r===state.route?'aria-current="page"':'')+'>'+esc(t)+'</button>').join("")+'</nav>';
  }
  function configNavigation() {
    if(!state.route.startsWith("config/")) return "";
    return '<nav class="config-nav" aria-label="Configurações">'+config.map(([id,label])=>{
      const route="config/"+id;
      return '<button type="button" class="config-link" data-route="'+route+'" '+(state.route===route?'aria-current="page"':'')+'>'+esc(label)+'</button>';
    }).join("")+'</nav>';
  }
  function top() {
    const isCase=state.route.startsWith("caso/"), isConfig=state.route.startsWith("config/");
    return '<header class="topbar"><div class="crumb">'+(isCase?go("casos","Casos")+" / "+esc(activeCase()[0])+" / ":isConfig?"Configurações / ":"")+'<strong>'+esc(names.get(state.route)||"Sofia")+'</strong></div><div class="toolbar">'+
      '<button type="button" class="search-button" data-action="search" aria-label="Buscar">'+icon("search")+'<span>Buscar</span></button></div></header>';
  }
  function composer(placeholder) {
    return '<form class="composer"><div class="composer-input"><textarea id="sofia-message" aria-label="Mensagem para a Sofia" placeholder="'+esc(placeholder)+'" rows="2"></textarea></div><div class="composer-tools">'+
      act("documents",icon("plus")+" Documentos","btn-secondary")+act("model","Automático","btn-secondary")+'<span class="spacer"></span><button class="btn-primary" type="submit" aria-label="Enviar">'+icon("send")+'</button></div></form>';
  }
  function home() {
    return '<div class="sofia-home"><div class="sofia-intro"><img class="sofia-mark" src="escudo.png" alt=""><h1>Olá, Marina</h1></div>'+
      composer("Pergunte sobre um caso, peça uma minuta ou anexe documentos")+
      '<p class="ai-note">A IA pode errar. Confira as páginas citadas antes de usar.</p><div class="suggestions">'+
      [["novo","Abrir caso novo"],["caso/pedidos","Montar pedidos"],["caso/peca","Escrever a peça"],["caso/peca","Conferir citações"],["caso/debate","Debater uma tese"],["tabela","Comparar documentos"]].map(x=>go(x[0],x[1],"suggestion")).join("")+
      '</div><div class="attention"><span><strong>Hoje pedem você:</strong> '+(state.caseViews.aprovado?"uma peça":"duas peças")+' para aprovar e prazos em 2 dias.</span>'+go("aprovacoes","Ver","btn-secondary")+'</div></div>';
  }
  const title = (t,sub="",action="") => '<div class="page-heading"><div><h1>'+esc(t)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':"")+'</div>'+action+'</div>';
  const box = (t,body) => '<section class="card"><h2>'+esc(t)+'</h2>'+body+'</section>';
  const table = (head,rows) => '<div class="table-wrap"><table class="table"><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  const field = (label,control) => '<label class="field"><span>'+esc(label)+'</span>'+control+'</label>';
  const examples=[
      ["Helena Duarte contra Loja Norte Eletro","Consumidor","Escolher os pedidos","2 dias","412 de 412","Meus"],
      ["Carlos Mota contra Banco Exemplo","Bancário","Um arquivo não abriu","9 dias","1.204 de 1.236","Meus"],
      ["Associação Vila Clara contra Operadora Exemplo","Saúde suplementar","Lendo os autos","Sem prazo","6.310 de 18.930","Lendo os autos"],
      ["Rita Campos contra Viação Exemplo","Consumidor","Confirmar o prazo","6 dias","96 de 96","Meus"],
      ["Pedro Alves contra Loja Exemplo","Consumidor","Recurso inominado","2 dias","188 de 188","Com prazo"],
      ["Lúcia Nunes contra Móveis Exemplo","Consumidor","Preparar a audiência","24/03","142 de 142","Com prazo"],
      ["Ação penal de exemplo, briga em um bar","Penal","Preparar o júri","14 dias","2.480 de 2.480","Com prazo"],
      ["Ana Exemplo contra Fábrica Exemplo","Trabalhista","Audiência","18/03","530 de 530","Meus"],
      ["José Exemplo contra o órgão previdenciário","Previdenciário","Enviar quesitos","5 dias","812 de 812","Com prazo"],
      ["Mercado Exemplo contra o Fisco estadual","Tributário","Achar comprovante","12 dias","1.940 de 1.940","Com prazo"]
    ];
  const ids=["helena","carlos","vila","rita","pedro","lucia","penal","ana","jose","mercado"];

  const otherCases = [
    [["Contrato","Lido"],["Extratos","32 páginas não abriram"]],
    [["Laudo","Lido, com 4 pontos para olhar"],["Prontuários","Em leitura"]],
    [["Bilhete","Lido"],["Reclamação","Lida"]],
    [["Sentença","Lida"],["Recurso","Pronto para aprovar"]],
    [["Ordem de serviço","Lida"],["Fotos","Lidas"]],
    [["Pronúncia","Lida"],["Laudo de lesões","Lido"],["Foto do local","Juntada fora do prazo da lei"]],
    [["Cartões de ponto","Lidos"],["Laudo de ruído","Lido"]],
    [["Carteiras de trabalho","Lidas"],["Notas de produtor","Lidas"]],
    [["Auto de infração","Lido"],["Comprovantes","Falta um mês"]]
  ];
  const otherSessions=["tv06","tv17","tv02","tv14","tv01","tv05","tv07","tv09","tv08"];
  examples.slice(1).forEach((row,i)=>names.set("outro/"+(i+1),row[0]));
  names.set("comeco","Preparar o programa");
  function otherCase(route) {
    const i=Number(route.split("/")[1])-1, row=examples[i+1];
    if(!row || !otherCases[i]) return null;
    const area=window.DZTribunalViews.routes.find(([r,t])=>r.startsWith("area/")&&t===row[1]);
    return title(row[0],row[1]+". "+row[4]+" páginas lidas.")+'<div class="g2">'+
      box("Documentos",table(["Documento","Situação"],otherCases[i].map(r=>r.map(esc))))+
      box("Próximo passo",'<div class="item"><strong>'+esc(row[2])+'</strong><span>'+esc(row[3])+'</span></div><div class="actions">'+
        go("sessao/"+otherSessions[i],"Abrir a sessão simulada","btn-primary")+
        (area?go(area[0],"Ver a área","btn-secondary"):"")+go("caso/tribunal","Tribunal Virtual","btn-secondary")+
        (i===3?go("escritorio/recursos","Ver o recurso","btn-secondary"):"")+'</div>')+'</div>'+
      '<p>O caso de Helena Duarte mostra todas as telas de um caso, do envio à aprovação.</p>'+
      go("caso/documentos","Abrir o caso de Helena","btn-secondary");
  }
  function activeCase() {
    return state.createdCases.find(c=>c.id===state.caseId)?.row || examples[ids.indexOf(state.caseId)]||examples[0];
  }
  function cases() {
    const rows=[...examples,...state.createdCases.map(c=>c.row)].filter(r=>state.filter==="Todos"||r[5]===state.filter||(state.filter==="Com prazo"&&r[3]!=="Sem prazo"));
    return title("Casos","Nomes e números inventados.",'<button type="button" class="btn-primary" data-route="novo">'+icon("plus")+' Novo caso</button>')+
      '<div class="suggestions filters">'+["Todos","Meus","Com prazo","Lendo os autos"].map(x=>'<button class="suggestion" data-filter="'+x+'" aria-pressed="'+(x===state.filter)+'">'+x+'</button>').join("")+'</div>'+
      table(["Caso","Área","Próximo passo","Prazo","Páginas lidas"],rows.map(r=>['<button type="button" class="case-link" data-case="'+(state.createdCases.find(c=>c.row===r)?.id || ids[examples.indexOf(r)])+'">'+esc(r[0])+'</button>',esc(r[1]),'<span class="status-badge '+(r[2]==="Um arquivo não abriu"?"error":r[2]==="Lendo os autos"?"info":["Preparar a audiência","Audiência"].includes(r[2])?"neutral":"warning")+'">'+esc(r[2])+'</span>',esc(r[3]),esc(r[4])]));
  }
  function newCase() {
    return title("Novo caso")+'<div class="g2"><section class="card form case-form">'+
      field("Cliente",'<input name="cliente" value="'+esc(state.draft.cliente)+'">')+field("Parte contrária",'<input name="parte" value="'+esc(state.draft.parte)+'">')+
      field("Área",'<select name="area">'+window.DZTribunalViews.routes.filter(([r])=>r.startsWith("area/")).map(([,a])=>a).map(a=>'<option '+(a===state.draft.area?"selected":"")+'>'+a+'</option>').join("")+'</select>')+
      field("O que aconteceu",'<textarea name="relato" rows="3">'+esc(state.draft.relato)+'</textarea>')+'</section>'+
      box("Autos",'<div class="item"><div><strong>autos-principais.pdf</strong><p>318 páginas</p></div><span class="status-badge success">Guardado</span></div><div class="item"><div><strong>provas-cliente.pdf</strong><p>94 páginas</p></div><span class="status-badge info">Lendo, 71%</span></div><div class="actions">'+
      act("documents","Escolher arquivos","btn-secondary")+act("drive","Trazer do Google Drive","btn-secondary")+'</div><p>Até 20 mil páginas por caso. Se o computador desligar, o envio continua de onde parou.</p>')+
      '</div><div class="actions">'+act("create-case","Criar o caso","btn-primary")+'</div>'+(state.created?'<p role="status">Caso criado na demonstração. '+esc(state.created[0])+'</p>':"");
  }
  function casePage() {
    const part=state.route.slice(5), name=names.get(state.route);
    if(state.caseId!=="helena") {
      const r=activeCase();
      if(part==="sofia") return title("Sofia",r[0])+ '<div class="message">'+state.messages.map(m=>'<div class="user-message">'+esc(m)+'</div><div class="answer">A Sofia não está ligada a uma IA nesta demonstração.</div>').join("")+composer("Pergunte sobre este caso")+'</div>';
      return title(r[0],r[1]+" · "+r[4]+" páginas",go("caso/sofia","Perguntar à Sofia","btn-primary"))+
        box(name||"Caso",'<p>Próximo passo: '+esc(r[2])+'.</p><p>Prazo: '+esc(r[3])+'.</p><div class="actions">'+go("caso/documentos","Documentos","btn-secondary")+go("caso/inventario","Inventário","btn-secondary")+go("caso/tribunal","Tribunal Virtual","btn-secondary")+'</div>');
    }
    if(part==="documentos") return title("Helena Duarte contra Loja Norte Eletro","Consumidor, juizado especial. 412 páginas lidas.",go("caso/sofia","Perguntar à Sofia","btn-primary"))+
      '<div class="g2">'+box("Peças dos autos",table(["Peça","Começa em","Páginas"],[["Petição inicial",page(1),"11"],["Documentos da autora",page(12),"107"],["Contestação",page(124),"53"],["Ata da audiência",page(391),"6"]]))+
      '<section class="card case-facts"><h2>Ficha do caso</h2>'+[[ "Compra do refrigerador","R$ 3.489,00, em 10/11/2025",23],["Primeiro conserto","02/12/2025, sem solução",38],["Segundo conserto","14/01/2026, troca recomendada",41],["Resposta da loja","Diz que foi mau uso",124]].map(x=>'<div class="item"><div><strong>'+x[0]+'</strong><p>'+x[1]+'</p></div>'+page(x[2])+'</div>').join("")+'</section></div>';
    if(part==="sofia") return '<div class="message case-chat"><h1 class="sr-heading">Sofia</h1><div class="user-message">A loja provou o mau uso?</div><div class="answer"><div class="answer-name"><img src="escudo.png" alt=""> <strong>Sofia</strong></div><p>Não. A loja afirma mau uso '+page(124)+', mas não juntou laudo. O próprio técnico da loja registrou o mesmo defeito duas vezes e recomendou a troca '+page(38)+' '+page(41)+'.</p><p>O ponto fraco: o segundo relatório não explica a causa, e a loja pode pedir perícia.</p><div class="actions">'+go("caso/debate","Levar ao debate","btn-secondary")+go("caso/pedidos","Montar os pedidos","btn-secondary")+'</div></div>'+
      state.messages.map(m=>'<div class="user-message">'+esc(m)+'</div><div class="answer">Na prévia, a Sofia não está ligada a uma IA. Confira a página dos autos '+page(41)+'.</div>').join("")+composer("Pergunte sobre este caso")+'</div>';
    if(part==="inventario") return title("Inventário","O que chegou, o que falta e o que está repetido.")+
      '<div class="g3">'+["6 de 6|arquivos lidos","412 de 412|páginas lidas","3|páginas para conferir"].map(x=>{const [a,b]=x.split("|");return box(a,"<p>"+b+"</p>")}).join("")+'</div>'+
      table(["Situação","O que encontramos","Origem"],[["Conferir","Fatura com leitura duvidosa",page(103)],["Conferir","Assinatura ilegível no segundo relatório",page(41)],["Falta","A contestação cita um laudo que não foi juntado",page(124)],["Repetido","A nota fiscal aparece duas vezes",page(23)]]);
    return title(name||"Caso","Helena Duarte contra Loja Norte Eletro")+
      box(name||"Caso",'<p>Revise os elementos deste caso e consulte a origem nos autos.</p><div class="actions">'+page(41)+go("caso/documentos","Abrir documentos","btn-secondary")+go("caso/debate","Debate","btn-secondary")+go("caso/peca","Peça","btn-secondary")+'</div>');
  }
  function page(n) { return '<button class="source" data-page="'+n+'">fls. '+n+'</button>'; }
  function other() {
    const r=state.route;
    const list=window.DZCaseListFidelity(r,state,{title,box,table,go,act,page,esc});
    if(list!==null) return list;
    if(r.startsWith("outro/")) return otherCase(r);
    const tribunal=window.DZTribunalViews(r,state,{title,box,table,go,act,page,esc,caseTitle:activeCase()[0]});
    if(tribunal!==null) return tribunal;
    const edition=window.DZEditionViews(r,state,{title,box,table,go,act,page,esc});
    if(edition!==null) return edition;
    const helpers={title,box,table,go,act,page,esc};
    const settings=window.DZSettingsFidelity(r,state,helpers);
    if(settings!==null) return settings;
    const documents=window.DZDocumentFidelity(r,state,helpers);
    if(documents!==null) return documents;
    if(!r.startsWith("caso/") && r!=="aprovacoes" && r!=="pronta") {
      const office=window.DZOfficeViews(r,state,{title,box,table,go,act,page,esc});
      if(office!==null) return office;
    }
    if(r.startsWith("caso/") && state.caseId!=="helena") return casePage();
    if(r==="inicio") return home();
    if(r==="conversa") return '<div class="message">'+state.messages.map(m=>'<div class="user-message">'+esc(m)+'</div><div class="answer"><strong>Sofia</strong><p>Esta é uma prévia. Nenhuma IA foi chamada.</p></div>').join("")+composer("Continue a conversa")+'</div>';
    if(r==="casos") return cases();
    if(r==="novo") return newCase();
    if(state.caseId==="helena") {
      const support=window.DZCaseSupportFidelity(r,state,helpers);
      if(support!==null) return support;
    }
    if(state.caseId==="helena" && (r.startsWith("caso/") || r==="aprovacoes" || r==="pronta")) {
      const view=window.DZCaseViews(r,state,{title,box,table,go,act,page,esc});
      if(view!==null) return view;
    }
    if(r.startsWith("caso/")) return casePage();
    if(r==="ativar" || r==="comeco") return '<div class="setup-flow"><ol class="setup-steps">'+
      ["Escolher como usar","Conferir o computador","Criar o administrador","Guardar as duas chaves","Ligar e testar a IA","Tudo pronto"].map((t,i)=>'<li '+(!i?'aria-current="step"':'')+'><b>'+(i+1)+'</b> '+esc(t)+'</li>').join("")+'</ol>'+
      title("Escolher como usar","Como você quer usar o programa?")+
      '<div class="setup-options"><label class="setup-choice"><span><strong>Só neste computador</strong><small>Para quem trabalha sozinho ou em equipe pequena. Não precisa de servidor.</small></span><input type="radio" name="mode" value="local" '+(state.mode==="local"?"checked":"")+'></label>'+
      '<label class="setup-choice"><span><strong>Servidor do escritório</strong><small>Para escritório grande: todos entram no mesmo servidor, que o próprio escritório administra.</small></span><input type="radio" name="mode" value="servidor" '+(state.mode==="servidor"?"checked":"")+'></label></div>'+
      '<div class="actions">'+act("continue","Continuar","btn-primary")+'</div></div>';
    if(r==="config/servidor") return title("Servidor do escritório","Opção para escritórios grandes. Você pode voltar a usar só este computador.")+
      '<section class="card server-options"><div class="item"><div><strong>Só neste computador</strong><p>Para quem trabalha sozinho ou em equipe pequena. Não precisa de servidor.</p></div>'+(state.mode==="local"?'<span class="status-badge success">Escolhido</span>':act("local","Usar assim","btn-secondary"))+'</div>'+
      '<div class="item"><div><strong>Servidor do escritório</strong><p>Para escritório grande: todos entram no mesmo servidor, que o próprio escritório administra.</p></div><span class="status-badge info">Informe o endereço abaixo</span></div></section>'+
      '<form class="card form server-form">'+field("Endereço do servidor",'<input type="url" name="server" placeholder="https://servidor.seu-escritorio.example" required value="'+esc(state.server)+'">')+
      '<p>Quem cuida da informática do escritório informa este endereço. A conexão precisa ser segura (https).</p><div><button class="btn-primary" type="submit">Salvar e conectar</button></div></form>';
    if(r==="aprovacoes") return title("Aprovações","Nada sai do programa sem um advogado aprovar.")+
      table(["Peça","Preparada por","Prazo","Citações"],[[go("caso/peca","Réplica de Helena Duarte","text-link"),"Marina Reis","2 dias",state.caseViews.aprovado?"Aprovada":"Em revisão"]]);
    if(r==="pronta") return title(state.caseViews.aprovado?"Peça aprovada":"Peça ainda não aprovada")+box("Revisão humana",go("caso/peca","Abrir a peça","btn-primary"));
    if(r==="busca") return title("Buscar em tudo")+act("search","Abrir busca","btn-primary");
    if(r==="config/ia") {
      const options=[["chatgpt","Conta ChatGPT (Codex)","Entre com a sua conta",true],["claude","Conta Claude (Claude Code)","Entre com a sua conta",true],
        ["key","Chave de API","De qualquer IA da lista aprovada",false],["openrouter","OpenRouter","Uma chave para várias IAs",false],
        ["local","IA dentro do computador","Nada sai da máquina. Pede placa de vídeo mais forte",false]];
      const toggle=(id,label,initial)=>'<button type="button" class="setting-switch" role="switch" aria-label="'+esc(label)+'" aria-checked="'+(state.settings[id]??initial)+'" data-setting="'+id+'"></button>';
      return title("Contas de IA","Use a conta que você já paga. O DZ23 não cobra pelo uso.")+
        '<p class="info-panel">As contas ChatGPT e Claude aparecem no programa depois que a autorização por escrito de cada empresa estiver registrada.</p>'+
        '<section class="card settings-list">'+options.map(([id,label,desc,initial])=>'<div class="item"><div><strong>'+esc(label)+'</strong><p>'+esc(desc)+'</p></div>'+(id==="key"?act("model","Colar chave","btn-secondary"):toggle(id,label,initial))+'</div>').join("")+'</section>'+
        '<section class="card settings-list"><div class="item"><div><strong>Trocar nomes e documentos por marcadores</strong><p>Antes de qualquer envio para a internet</p></div>'+toggle("mask","Trocar nomes e documentos por marcadores",true)+'</div></section>';
    }
    return title(names.get(r)||"Configurações")+box("Tela pendente",'<p>Conteúdo e ações aguardam o lote correspondente da demonstração.</p><div class="actions">'+go("caso/documentos","Abrir caso de Helena","btn-secondary")+go("config/servidor","Servidor do escritório","btn-secondary")+'</div>');
  }
  let timer;
  function notice(text) { state.notice=text; render(); clearTimeout(timer); timer=setTimeout(()=>{state.notice="";render();},3500); }
  function modal() {
    return '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="Buscar no programa"><div class="page-heading"><h2>Buscar no programa</h2><button type="button" class="icon-button" data-action="close" aria-label="Fechar busca">×</button></div><input id="global-search" aria-label="Busca" placeholder="Buscar telas e casos"><div class="search-results">'+
      [...names].map(([r,t])=>go(r,t,"search-result")).join("")+'</div></div></div>';
  }
  let renderedRoute=null;
  function render() {
    const scrollSelectors=[".nav",".config-nav",".content"];
    const scrolls=scrollSelectors.map(selector=>{
      const el=app.querySelector(selector);
      return el ? [el.scrollLeft,el.scrollTop] : [0,0];
    });
    const sameRoute=renderedRoute===state.route;
    const focused=document.activeElement;
    const focusKey=focused && app.contains(focused) ? focusIdentity(focused) : null;
    const selection=focused && typeof focused.selectionStart==="number" ? [focused.selectionStart,focused.selectionEnd] : null;
    document.body.dataset.theme=state.theme;
    app.innerHTML='<div class="shell">'+sidebar()+'<section class="workspace">'+top()+tabs()+'<div class="workspace-body">'+configNavigation()+'<main class="content">'+(state.route==="caso/inventario"&&state.caseId.startsWith("novo-")?'<p role="status">Caso criado na demonstração. '+esc(activeCase()[0])+'</p>':"")+other()+'</main></div></section>'+
      '<footer class="footer">Demonstração com dados inventados · nenhuma informação é gravada, enviada ou analisada por IA</footer></div>'+
      (state.search?modal():"")+(state.documentPage!==null?documentPanel():"")+(state.notice?'<div class="toast" role="status">'+esc(state.notice)+'</div>':"");
    renderedRoute=state.route;
    scrollSelectors.forEach((selector,index)=>{
      const el=app.querySelector(selector);
      if(el && (selector!==".content" || sameRoute)) el.scrollTo(scrolls[index][0],scrolls[index][1]);
    });
    const helpers={title,box,table,go,act,page,esc};
    window.DZCaseSupportFidelity.bind(app,state,helpers);
    window.DZSettingsFidelity.bind(app,state,helpers);
    window.DZDocumentFidelity.bind(app,state,helpers);
    window.DZOfficeViews.bind(app,state,helpers);
    const shell=app.querySelector(".shell");
    const composer=app.querySelector(".composer textarea");
    if(composer) composer.value=messageDrafts.get(state.route)||"";
    if(state.search || state.documentPage!==null) shell.inert=true;
    if(state.documentPage!==null) {
      app.querySelector('[data-action="close-document"]').focus();
    } else if(state.search) {
      const target=findFocus(focusKey);
      (target && target.closest(".modal") ? target : app.querySelector("#global-search")).focus();
    } else {
      const target=findFocus(focusKey);
      if(target) {
        target.focus({preventScroll:true});
        if(selection && typeof target.setSelectionRange==="function") target.setSelectionRange(...selection);
      }
    }
  }
  function focusIdentity(el) {
    if(!el.matches("button,input,select,textarea")) return null;
    const keys=["route","action","filter","page","case","setting"];
    const key=keys.find(k=>el.dataset[k]!==undefined);
    const selector=key?'[data-'+key+'="'+CSS.escape(el.dataset[key])+'"]':
      el.id?'#'+CSS.escape(el.id):el.name?el.tagName.toLowerCase()+'[name="'+CSS.escape(el.name)+'"]':null;
    if(!selector) return null;
    return {selector,index:[...app.querySelectorAll(selector)].indexOf(el)};
  }
  function findFocus(key) {
    return key ? app.querySelectorAll(key.selector)[key.index] : null;
  }
  let searchReturn=null, documentReturn=null;
  function documentPanel() {
    const n=state.documentPage, p=window.DZDemoPages?.[n];
    return '<div class="modal-backdrop document-backdrop"><section class="modal document-panel" role="dialog" aria-modal="true" aria-label="Folha dos autos">'+
      '<header class="page-heading"><h2>'+esc(p?.[0]||"Página não encontrada")+'</h2><button type="button" class="icon-button" data-action="close-document" aria-label="Fechar documento">×</button></header>'+
      (p?'<div class="document-paper"><span>fls. '+n+'</span><h3>'+esc(p[0])+'</h3><p><mark>'+esc(p[1])+'</mark></p><p>'+esc(p[2])+'</p></div><p>O trecho marcado é a origem da informação.</p>':"<p>Esta página de exemplo não está disponível.</p>")+'</section></div>';
  }
  function closeDocument() {
    state.documentPage=null;render();
    const target=findFocus(documentReturn)||app.querySelector("main");
    if(target) {if(target.tagName==="MAIN") target.tabIndex=-1;target.focus();}
    documentReturn=null;
  }
  function route(r) {
    if(r.startsWith("caso/") || r.startsWith("outro/")) state.tribunalCaseContext=true;
    else if(!r.startsWith("sessao/") && !r.startsWith("ata/")) state.tribunalCaseContext=false;
    if(r.startsWith("outro/")) state.caseId=ids[Number(r.split("/")[1])]||"helena";
    r=({nuvem:"nuvem/acesso",empresa:"empresa/carteira",treino:"treino/trilhas"})[r]||r;
    if(!names.has(r)&&r!=="config/ia") return notice("Tela de exemplo ainda não integrada.");
    state.search=false; state.notice=""; state.route=r; render();
    const heading=app.querySelector("main h1");
    if(heading) {heading.tabIndex=-1;heading.focus();}
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.setting) {
      const id=b.dataset.setting;
      state.settings[id]=b.getAttribute("aria-checked")!=="true";
      return render();
    }
    if(b.dataset.case) {
      const i=ids.indexOf(b.dataset.case);
      if(i>0) return route("outro/"+i);
      state.caseId=b.dataset.case;return route("caso/documentos");
    }
    if(b.dataset.route) {
      if(b.closest(".sidebar") && b.dataset.route==="caso/documentos") state.caseId="helena";
      else if(b.dataset.route.startsWith("caso/") && !state.route.startsWith("caso/") && !state.route.startsWith("outro/")) state.caseId="helena";
      return route(b.dataset.route);
    }
    if(b.dataset.filter) {state.filter=b.dataset.filter;return render();}
    if(b.dataset.page) {
      documentReturn=focusIdentity(b);state.documentPage=Number(b.dataset.page);return render();
    }
    if(b.dataset.action?.startsWith("caso-")) {
      const action=b.dataset.action;
      if(action==="caso-confirmar-aprovacao" || action==="caso-aprovar")
        return confirmApproval(action);
      const input=app.querySelector('[data-case-field="'+CSS.escape(action)+'"]');
      window.DZCaseViews.reduce(state,action,input?.value);
      return render();
    }
    switch(b.dataset.action) {
      case "menu": state.collapsed=!state.collapsed; return render();
      case "theme": state.theme=state.theme==="claro"?"escuro":"claro"; return render();
      case "search": searchReturn=focusIdentity(b);state.search=true; return render();
      case "close": return closeSearch();
      case "close-document": return closeDocument();
      case "continue": state.mode=document.querySelector('input[name="mode"]:checked')?.value||"local"; state.initialized=true;return route(state.mode==="local"?"inicio":"config/servidor");
      case "local": state.mode="local"; return route("ativar");
      case "create-case":
        if(!state.draft.cliente.trim()||!state.draft.parte.trim()) return notice("Informe cliente e parte contrária.");
        state.created=[state.draft.cliente.trim()+" contra "+state.draft.parte.trim(),state.draft.area,"Revisar dados","Sem prazo","0 de 0","Meus"];
        const id="novo-"+(state.createdCases.length+1);
        state.createdCases.push({id,row:state.created});
        state.caseId=id;return route("caso/inventario");
      case "documents": return notice("Aqui abre a escolha de documentos do caso, da biblioteca ou do Google Drive.");
      case "drive": return notice("Google Drive · escolha de arquivos simulada.");
      case "model": return notice("No Automático, o programa escolhe o modelo para a tarefa.");
    }
  });
  function showSource(n) {
    const source=window.DZCaseViews.folhas[n];
    if(!source) return notice("Página de exemplo: fls. "+n+". Trecho não disponível nesta demonstração.");
    showDialog("Fls. "+n+" · "+source[0],source[1],"Fechar",null);
  }
  document.addEventListener("dz-edition:approval-request",()=>{
    if(window.DZEditionViews.canApprove(state.caseViews) && !state.caseViews.aprovado) confirmApproval("caso-confirmar-aprovacao");
  });
  function confirmApproval(action) {
    showDialog("Confirmar aprovação humana","Confirme que revisou as mudanças, as citações e os pedidos. O segundo fator é simulado nesta demonstração.","Confirmar aprovação",()=>{
      window.DZCaseViews.reduce(state,action,"confirmado"); render();
    });
  }
  function showDialog(heading,description,label,confirm) {
    const previous=document.activeElement;
    const dialog=document.createElement("dialog");
    dialog.className="demo-dialog"; dialog.setAttribute("aria-label",heading);
    dialog.innerHTML='<h2>'+esc(heading)+'</h2><p>'+esc(description)+'</p><div class="actions"><button type="button" class="btn-secondary" data-cancel>Cancelar</button><button type="button" class="btn-primary" data-confirm>'+esc(label)+'</button></div>';
    document.body.append(dialog);
    dialog.querySelector("[data-cancel]").hidden=!confirm;
    dialog.querySelector("[data-cancel]").onclick=()=>dialog.close();
    dialog.querySelector("[data-confirm]").onclick=()=>{dialog.close();if(confirm) confirm();};
    dialog.addEventListener("close",()=>{dialog.remove();if(previous?.isConnected) previous.focus();},{once:true});
    dialog.showModal();
  }
  document.addEventListener("input",e=>{
    if(e.target.matches('input[name="mode"]:checked')) state.mode=e.target.value;
    if(e.target.matches('.server-form input[name="server"]')) state.server=e.target.value;
    if(e.target.matches(".composer textarea")) messageDrafts.set(state.route,e.target.value);
    if(state.route==="novo" && Object.hasOwn(state.draft,e.target.name)) state.draft[e.target.name]=e.target.value;
    if(e.target.id!=="global-search") return;
    const q=e.target.value.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    document.querySelectorAll(".search-result").forEach(b=>{b.hidden=!b.textContent.toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").includes(q);});
  });
  document.addEventListener("submit",e=>{
    e.preventDefault();
    if(e.target.matches(".composer")) {
      const text=e.target.querySelector("textarea").value.trim(); if(!text) return;
      messageDrafts.delete(state.route);
      state.messages.push(text); return route(state.route==="inicio"?"conversa":"caso/sofia");
    }
    if(e.target.matches(".server-form")) {
      try { const url=new URL(e.target.elements.server.value); if(url.protocol!=="https:"||url.username||url.password) throw new Error(); state.server=url.origin; }
      catch {return notice("Use um endereço HTTPS sem usuário ou senha.");}
      state.initialized=true;route("inicio");return notice("Conexão simulada. Nenhum servidor foi acessado.");
    }
  });
  document.addEventListener("keydown",e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k") {e.preventDefault();if(!state.search && state.documentPage===null){searchReturn=focusIdentity(document.activeElement);state.search=true;render();}}
    if(e.key==="Escape"&&state.documentPage!==null) {e.preventDefault();closeDocument();return;}
    if(e.key==="Escape"&&state.search) {e.preventDefault();closeSearch();}
    if(e.key==="Tab"&&(state.search || state.documentPage!==null)) {
      const items=[...app.querySelectorAll(".modal button,.modal input")].filter(el=>!el.hidden&&!el.disabled);
      if(e.shiftKey&&document.activeElement===items[0]) {e.preventDefault();items.at(-1).focus();}
      else if(!e.shiftKey&&document.activeElement===items.at(-1)) {e.preventDefault();items[0].focus();}
    }
    if(e.key==="Enter"&&!e.shiftKey&&e.target.matches(".composer textarea")) {e.preventDefault();e.target.form.requestSubmit();}
  });
  function closeSearch() {
    state.search=false;render();(findFocus(searchReturn)||app.querySelector('[data-action="search"]')).focus();searchReturn=null;
  }
  document.addEventListener("dz-tribunal-abrir-caso",e=>{
    if(!window.DZTribunalViews.routes.some(([r,t])=>r.startsWith("area/") && t===e.detail)) return;
    state.draft.area=e.detail; route("novo");
  });
  document.addEventListener("dz-office:local",()=>route("ativar"));
  window.DZCaseListFidelity.bind(app,state);
  window.demoWindow?.onNavigate(route);
  render();
})();
