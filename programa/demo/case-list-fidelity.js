/* AP-19j. Telas de casos da demonstração, com dados exclusivamente fictícios.
 * Carregar antes do renderer. Consultar a função antes das telas antigas.
 * O renderer continua responsável por data-route, data-case, data-filter,
 * data-action e pela criação do caso. bind é opcional para sincronizar o formulário.
 */
(function (root) {
  "use strict";
  const examples = [
    ["helena","Helena Duarte contra Loja Norte Eletro","Consumidor","Escolher os pedidos","2 dias","412 de 412","Meus",""],
    ["carlos","Carlos Mota contra Banco Exemplo","Bancário","Um arquivo não abriu","9 dias","1.204 de 1.236","Meus","error"],
    ["vila","Associação Vila Clara contra Operadora Exemplo","Saúde suplementar","Lendo os autos","Sem prazo","6.310 de 18.930","Lendo os autos","info"],
    ["rita","Rita Campos contra Viação Exemplo","Consumidor","Confirmar o prazo","6 dias","96 de 96","Meus","warning"],
    ["pedro","Pedro Alves contra Loja Exemplo","Consumidor","Recurso inominado","2 dias","188 de 188","Com prazo","warning"],
    ["lucia","Lúcia Nunes contra Móveis Exemplo","Consumidor","Preparar a audiência","24/03","142 de 142","Com prazo","neutral"],
    ["penal","Ação penal de exemplo, briga em um bar","Penal","Preparar o júri","14 dias","2.480 de 2.480","Com prazo","warning"],
    ["ana","Ana Exemplo contra Fábrica Exemplo","Trabalhista","Audiência","18/03","530 de 530","Meus","neutral"],
    ["jose","José Exemplo contra o órgão previdenciário","Previdenciário","Enviar quesitos","5 dias","812 de 812","Com prazo","warning"],
    ["mercado","Mercado Exemplo contra o Fisco estadual","Tributário","Achar comprovante","12 dias","1.940 de 1.940","Com prazo","warning"]
  ];
  const details = [
    ["tv06",[["Contrato","Lido"],["Extratos","32 páginas não abriram"]]],
    ["tv17",[["Laudo","Lido, com 4 pontos para olhar"],["Prontuários","Em leitura"]]],
    ["tv02",[["Bilhete","Lido"],["Reclamação","Lida"]]],
    ["tv14",[["Sentença","Lida"],["Recurso","Pronto para aprovar"]]],
    ["tv01",[["Ordem de serviço","Lida"],["Fotos","Lidas"]]],
    ["tv05",[["Pronúncia","Lida"],["Laudo de lesões","Lido"],["Foto do local","Juntada fora do prazo da lei"]]],
    ["tv07",[["Cartões de ponto","Lidos"],["Laudo de ruído","Lido"]]],
    ["tv09",[["Carteiras de trabalho","Lidas"],["Notas de produtor","Lidas"]]],
    ["tv08",[["Auto de infração","Lido"],["Comprovantes","Falta um mês"]]]
  ];
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
  const field = (label, control) => '<label class="field"><span>'+escape(label)+'</span>'+control+'</label>';
  function rowsFor(state) {
    return [...examples, ...(Array.isArray(state.createdCases) ? state.createdCases : [])
      .filter(c => c && Array.isArray(c.row)).map(c => [c.id,...c.row,""])];
  }
  function matches(row, filter) {
    return !filter || filter === "Todos" || row[6] === filter ||
      (filter === "Com prazo" && /dias/.test(row[4]));
  }
  function view(route, state, h) {
    if (route !== "casos" && route !== "novo" && !/^outro\/[1-9]$/.test(route)) return null;
    const {title,box,table,go,act,esc} = h;
    if (route === "casos") {
      const rows = rowsFor(state).filter(row => matches(row,state.filter));
      return title("Casos","Nomes e números inventados.",go("novo","Novo caso","btn-primary"))+
        '<div class="suggestions filters" aria-label="Filtrar casos">'+
        ["Todos","Meus","Com prazo","Lendo os autos"].map(f =>
          '<button type="button" class="suggestion" data-filter="'+escape(f)+'" aria-pressed="'+
          ((state.filter || "Todos")===f)+'">'+escape(f)+'</button>').join("")+'</div>'+
        (rows.length ? table(["Caso","Área","Próximo passo","Prazo","Páginas lidas"],rows.map(r => [
          '<button type="button" class="case-link" data-case="'+escape(r[0])+'">'+esc(r[1])+'</button>',
          esc(r[2]),'<span class="status-badge '+escape(r[7] || "neutral")+'">'+esc(r[3])+'</span>',
          esc(r[4]),esc(r[5])
        ])) : '<p role="status">Nenhum caso neste filtro.</p>');
    }
    if (route === "novo") {
      const d = state.draft || {};
      const areas = root.DZTribunalViews?.routes?.filter(([r])=>r.startsWith("area/")).map(([,a])=>a)
        || ["Consumidor","Trabalhista","Civil","Bancário"];
      return title("Novo caso")+'<div class="g2"><section class="card form case-form">'+
        field("Cliente",'<input name="cliente" value="'+escape(d.cliente)+'">')+
        field("Parte contrária",'<input name="parte" value="'+escape(d.parte)+'">')+
        field("Área",'<select name="area">'+areas.map(a=>'<option'+(a===d.area?' selected':'')+'>'+escape(a)+'</option>').join("")+'</select>')+
        field("O que aconteceu",'<textarea name="relato" rows="3">'+escape(d.relato)+'</textarea>')+
        '</section>'+box("Autos",
          '<div class="item"><div><strong>autos-principais.pdf</strong><p>318 páginas</p></div><span class="status-badge success">Guardado</span></div>'+
          '<div class="item"><div><strong>provas-cliente.pdf</strong><p>94 páginas</p></div><span class="status-badge info">Lendo, 71%</span></div>'+
          '<div class="actions">'+act("documents","Escolher arquivos","btn-secondary")+act("drive","Trazer do Google Drive","btn-secondary")+'</div>'+
          '<p>Até 20 mil páginas por caso. Se o computador desligar, o envio continua de onde parou.</p>')+
        '</div><div class="actions">'+act("create-case","Criar o caso","btn-primary")+'</div>';
    }
    const i = Number(route.split("/")[1])-1;
    const row = examples[i+1], detail = details[i];
    if (!row || !detail) return null;
    const area = root.DZTribunalViews?.routes?.find(([r,t])=>r.startsWith("area/") && t===row[2]);
    return title(row[1],row[2]+". "+row[5]+" páginas lidas.")+
      '<div class="g2">'+box("Documentos",table(["Documento","Situação"],detail[1].map(r=>r.map(esc))))+
      box("Próximo passo",'<div class="item"><strong>'+esc(row[3])+'</strong><span>'+esc(row[4])+'</span></div>'+
        '<div class="actions">'+go("sessao/"+detail[0],"Abrir a sessão simulada","btn-primary")+
        (area?go(area[0],"Ver a área","btn-secondary"):"")+go("caso/tribunal","Tribunal Virtual","btn-secondary")+
        (i===3?go("escritorio/recursos","Ver o recurso","btn-secondary"):"")+'</div>')+
      '</div><p>O caso de Helena Duarte mostra todas as telas de um caso, do envio à aprovação.</p>'+
      '<button type="button" class="btn-secondary" data-case="helena">Abrir o caso de Helena</button>';
  }
  function bind(container,state) {
    const onChange = event => {
      const target = event.target;
      if (state.route === "novo" && target.matches('select[name="area"]') &&
          Object.prototype.hasOwnProperty.call(state.draft || {},target.name)) {
        state.draft[target.name] = target.value;
      }
    };
    container.addEventListener("change",onChange);
    return () => container.removeEventListener("change",onChange);
  }
  view.bind = bind;
  if (typeof module !== "undefined" && module.exports) module.exports = view;
  if (root) root.DZCaseListFidelity = view;
})(typeof window !== "undefined" ? window : globalThis);
