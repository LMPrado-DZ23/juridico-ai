/* AP-19h. Referência documental da prévia. Dados fictícios e ações locais. */
(function (root) {
  "use strict";
  const routes = ["biblioteca","biblio","tabela","estudio","timbrado","roteiros","roteironovo",
    "contratos","contratos/analise","contratos/versoes","contratos/clausulas",
    "contratos/parecer","contratos/vigencia","regras"];
  const sessions = new WeakMap();
  const scripts = [
    ["Resumo dos autos","Linha do tempo com páginas","Ler os autos; identificar datas; conferir páginas."],
    ["Réplica","Responde ponto a ponto a contestação","Ler a contestação; listar pontos; vincular provas."],
    ["Conferir citações","Lei e jurisprudência na fonte","Identificar citações; conferir fontes; registrar lacunas."],
    ["Preparar audiência","Perguntas e provas","Listar pontos controvertidos; preparar perguntas."],
    ["Relatório para o cliente","Linguagem simples","Resumir o andamento; revisar linguagem."],
    ["Análise de contrato","Cláusulas e riscos","Ler cláusulas; comparar regras; revisar riscos."]
  ];
  const documents = [
    ["Nota fiscal","10/11/2025",23,"Compra e valor pago","Sim","Baixo"],
    ["Primeiro relatório","02/12/2025",38,"Primeiro conserto sem solução","Sim","Baixo"],
    ["Segundo relatório","14/01/2026",41,"Troca recomendada","Ilegível","Assinatura a conferir"],
    ["Fatura do cartão","Leitura duvidosa",103,"Cobrança após cancelar","Não se aplica","Falta provar pagamento"]
  ];
  const excerpts = {
    23:"Refrigerador, uma unidade. Valor pago: R$ 3.489,00. Data da compra: 10/11/2025.",
    38:"Em 02/12/2025, o aparelho não manteve a temperatura. Feito reparo.",
    41:"O aparelho apresenta o mesmo defeito do primeiro atendimento. Recomenda-se a troca do produto. Assinatura do técnico: ilegível.",
    103:"Parcela lançada após o pedido de cancelamento. Página com leitura duvidosa. Confira a imagem original."
  };
  const rules = [["Multa por atraso","2%","Até 5%","Acima de 5%"],
    ["Foro","Cidade do cliente","Capital do estado","Fora do estado"],
    ["Prazo de aviso","30 dias","60 dias","Sem saída antecipada"]];
  const contractRows = {
    "contratos/analise":[["Multa por atraso","8% sobre a parcela","Até 5%","Fora da regra"],
      ["Foro","Cidade do cliente","Cidade do cliente","De acordo"],
      ["Proteção de dados","Ausente","Obrigatória","Cláusula ausente"],
      ["Renovação","Automática no anexo 2","Aviso de 30 dias","Conferir"]],
    "contratos/versoes":[["Multa","5%","8%","O cliente paga mais em caso de atraso"],
      ["Anexo 2","Sem renovação","Renovação automática","Continua se ninguém avisar"]],
    "contratos/clausulas":[["Confidencialidade","4","Marina Reis"],["Proteção de dados","2","Marina Reis"],["Reajuste anual","3","Rafael Lima"]],
    "contratos/vigencia":[["Prestação de serviços","Avisar que não renova","30/04/2027","Confirmar"],
      ["Aluguel da sede","Reajuste","01/06/2027","Confirmar"],["Licença de software","Fim da garantia","15/07/2027","Confirmado"]]
  };
  const titles = {"contratos":"Contratos e pareceres","contratos/analise":"Análise de contrato",
    "contratos/versoes":"Comparar versões","contratos/clausulas":"Biblioteca de cláusulas",
    "contratos/parecer":"Parecer","contratos/vigencia":"Vigência, renovação e obrigações"};
  const models = ["Faixa lateral","Clássico","Cabeçalho cheio","Discreto","Moldura"];
  const colors = ["#5b3410","#10263a","#1a47b4","#17633f","#7a1f2b","#333a42"];
  const kinds = ["Carta","Procuração","Contrato de honorários","Proposta de honorários","Notificação extrajudicial","Recibo","Declaração"];
  const paperText = {
    "Carta":["À senhora Helena Duarte,","Informamos que a réplica está pronta para revisão. Para concluir, precisamos do comprovante de pagamento da fatura.","Ficamos à disposição para qualquer dúvida."],
    "Procuração":["Outorgante: [nome, documentos e endereço do cliente].","Outorgado: [nome do advogado e número da OAB].","Poderes: [texto conferido pelo advogado responsável].","Finalidade: [processo ou assunto]."],
    "Contrato de honorários":["Contratante: [nome do cliente].","Serviço: [descrição do trabalho].","Valor e forma de pagamento: [combinado].","Demais cláusulas: [texto do modelo do escritório]."],
    "Proposta de honorários":["Prezada cliente,","Apresentamos a proposta para acompanhar o seu caso, com o que está incluído, o valor e as datas de pagamento.","Validade desta proposta: [data]."],
    "Notificação extrajudicial":["À Loja Norte Eletro,","O refrigerador apresentou o mesmo defeito em duas visitas técnicas.","Pede-se a devolução do valor pago no prazo de [prazo]."],
    "Recibo":["Recebemos de [nome] o valor de [valor], referente a [serviço].","Forma de pagamento: [forma]."],
    "Declaração":["Declaramos, para os devidos fins, que [texto da declaração]."]
  };
  const slides = ["Resumo para a cliente","Compra do refrigerador","Primeiro atendimento técnico",
    "Segundo atendimento técnico","Cobrança após o cancelamento","Documentos a conferir"];
  const defaults = () => ({columns:[],answers:{},custom:[],selected:null,notice:"",confirmed:[],
    paper:{documento:"Carta",modelo:models[0],cor:colors[0],nome:"Reis Advocacia",lema:"Advocacia do consumidor",
      adv:"Marina Reis",oab:"OAB/UF 000.000",tel:"(00) 0000-0000",mail:"contato@exemplo.com.br",end:"Rua de Exemplo, 100, Cidade/UF"},saved:null});
  function session(state) {
    if (!sessions.has(state)) sessions.set(state,defaults());
    return sessions.get(state);
  }
  function render(route,state,h) {
    if (!routes.includes(route)) return null;
    const m=session(state), E=h.esc, go=h.go;
    const action=(key,label)=>'<button type="button" class="btn-secondary" data-dz-doc-action="'+E(key)+'">'+E(label)+'</button>';
    const field=(key,label,value="",type="text")=>'<label class="field">'+E(label)+'<input type="'+type+'" data-dz-doc-field="'+E(key)+'" value="'+E(value)+'"></label>';
    const select=(key,label,options,value)=>'<label class="field">'+E(label)+'<select data-dz-doc-field="'+E(key)+'">'+
      options.map(v=>'<option '+(v===value?"selected":"")+'>'+E(v)+'</option>').join("")+'</select></label>';
    const table=(heads,rows)=>h.table(heads,rows.map(row=>row.map(v=>E(v))));
    const cards=(items)=>items.map(([n,d,r])=>h.box(n,'<p>'+E(d)+'</p>'+go(r,"Abrir"))).join("");
    const nav=()=>["analise","versoes","clausulas","parecer","vigencia"].map(k=>go("contratos/"+k,titles["contratos/"+k])).join(" ");
    let title="",sub="",body="";
    if(route==="biblioteca"||route==="biblio") {
      title="Biblioteca"; sub="Arquivos e modelos que servem para vários casos.";
      body=h.table(["Nome","Tipo","Usado em","Mudou"],[
        ["Réplica, produto com defeito","Modelo em Word","12 casos","08/03"],
        ["Petição inicial, cobrança indevida","Modelo em Word","9 casos","02/03"],
        ["Contrato de honorários","Modelo em Word","21 casos","14/02"],
        ["Tabela de custas do escritório","Planilha","4 casos","10/01"]
      ].map(row=>[go("estudio",row[0]),...row.slice(1).map(E)]));
    } else if(route==="tabela") {
      title="Revisão em tabela"; sub="A mesma pergunta feita a muitos documentos. Cada célula abre a página de origem.";
      body=action("column","Nova pergunta")+m.columns.map((v,i)=>field("question:"+i,"Pergunta "+(i+1),v)).join("")+
        h.table(["Documento","Data","O que prova","Assinado?","Risco",...m.columns.map(v=>v||"Nova pergunta")],
          documents.map(([n,d,p,proof,sig,risk])=>[E(n),action("page:"+p,d+" · fl. "+p),E(proof),E(sig),E(risk),
            ...m.columns.map((_,i)=>action("answer:"+i+":"+p,m.answers[i+":"+p]||"A conferir"))]))+
        (m.page? h.box("Página de origem · fl. "+m.page,"<p><strong>"+E(documents.find(d=>d[2]===m.page)?.[0]||"")+"</strong></p><p>"+E(excerpts[m.page]||"Página indisponível.")+"</p>"+action("close","Fechar")):"")+
        (m.edit ? h.box("Conferir resposta",field("response","Resposta",m.response||"")+action("save-answer","Salvar resposta")):"");
    } else if(route==="estudio") {
      title="Estúdio"; sub="Word, planilha e apresentação, sem sair do programa.";
      body=cards([["Réplica de Helena Duarte","Word, versão 3","caso/peca"],
        ["Cálculo da devolução","Planilha","escritorio/calculos"],["Resumo para a cliente","Apresentação, 6 páginas","estudio"]])+
        action("presentation","Abrir apresentação")+(m.presentation?h.box(slides[m.presentation-1], "<p>Apresentação de exemplo · 6 páginas</p>"+
          (m.presentation<6?action("next-slide","Próxima página"):"<p>Última página</p>")+"<p>Página "+m.presentation+"</p>"):"");
    } else if(route==="roteiros"||route==="roteironovo") {
      title=route==="roteiros"?"Roteiros":"Criar roteiro"; sub="Tarefas prontas que a Sofia executa passo a passo.";
      if(route==="roteironovo") body=field("script-name","Nome",m.scriptName||"")+
        '<label class="field">Passos<textarea data-dz-doc-field="script-steps" rows="5">'+E(m.scriptSteps||"")+'</textarea></label>'+action("create","Salvar roteiro");
      else body=go("roteironovo","Criar roteiro")+" "+[...scripts,...m.custom].map(([n,d],i)=>h.box(n,"<p>"+E(d)+"</p>"+action("script:"+i,"Usar"))).join("")+
        (m.selected!==null?h.box("Roteiro selecionado","<p>"+E([...scripts,...m.custom][m.selected][2])+"</p>"+go("conversa","Abrir conversa com Sofia")):"");
    } else if(route==="timbrado") {
      title="Papel timbrado"; sub="Escolha o modelo uma vez. Todo documento do escritório sai com ele.";
      const p=m.paper;
      body=h.box("Configurar timbre",select("documento","Documento",kinds,p.documento)+select("modelo","Modelo",models,p.modelo)+
        colors.map(c=>action("color:"+c,c)).join(" ")+field("cor","Outra cor",p.cor,"color")+
        '<label class="field">Logotipo do escritório<input type="file" accept="image/png,image/jpeg,image/webp" data-dz-doc-logo></label>'+
        [["nome","Nome do escritório"],["lema","Linha de apoio"],["adv","Quem assina"],["oab","OAB"],
          ["tel","Telefone"],["mail","E-mail"],["end","Endereço"]].map(([k,l])=>field(k,l,p[k])).join(""))+
        h.box("Prévia",'<article data-dz-doc-paper data-modelo="'+E(p.modelo)+'">\n'+
          (p.logo?'<img alt="Logotipo do escritório" width="80" src="'+E(p.logo)+'">':"")+
          '<h3>'+E(p.nome)+'</h3><p>'+E(p.lema)+'</p><hr><h4>'+E(p.documento)+'</h4><p>Rascunho</p>'+
          (paperText[p.documento]||[]).map(t=>'<p>'+E(t)+'</p>').join("")+
          '<p>'+E(p.adv)+' · '+E(p.oab)+'</p><footer>'+E([p.tel,p.mail,p.end].join(" · "))+'</footer></article>'+
          action("print","Imprimir ou salvar em PDF")+action("word","Gerar Word")+action("save-paper","Salvar como padrão")+
          action("import","Importar meu timbre em Word")+"<p>Peça de processo sai com a marca de rascunho até o advogado aprovar.</p>");
    } else if(route==="regras") {
      title="Regras de negociação"; sub="O que o escritório aceita, negocia ou recusa em cada contrato.";
      body=table(["Cláusula","Preferido","Aceitável","Recusar"],rules);
    } else {
      title=titles[route]; sub=route==="contratos"?"Análise, versões, cláusulas e pareceres.":"Contrato de prestação de serviços, 18 páginas.";
      if(route==="contratos") body=nav();
      else if(route==="contratos/parecer") body=h.box("PARECER",
        "<p><strong>Pergunta.</strong> A cliente pode encerrar o contrato antes do prazo?</p>"+
        "<p><strong>Premissa a conferir.</strong> O aviso foi enviado por e-mail em 01/03/2027.</p>"+
        "<p><strong>Análise.</strong> O contrato permite a saída com aviso de 30 dias.</p>"+
        "<p><strong>Posição contrária.</strong> O e-mail pode não valer como aviso.</p>"+
        "<p><strong>Limite.</strong> Este texto não examinou os aditivos.</p>"+
        (m.confirmed.includes("premissa")?"<p>Premissa confirmada nesta sessão.</p>":action("premissa","Confirmar a premissa")))+nav();
      else {
        const heads={"contratos/analise":["Cláusula","O que diz","Regra do escritório","Situação"],
          "contratos/versoes":["Trecho","Antes","Agora","O que muda"],
          "contratos/clausulas":["Cláusula","Versão","Aprovada por"],
          "contratos/vigencia":["Contrato","Compromisso","Data","Situação"]};
        body=table(heads[route],contractRows[route])+ (route==="contratos/analise"?
          "<p>O programa explica por que a cláusula pode ser questionada. O advogado decide.</p>"+go("regras","Ver as regras"):"")+nav();
      }
    }
    return '<div data-dz-document-fidelity="'+E(route)+'">'+h.title(title,sub)+body+
      (m.notice?'<p role="status">'+E(m.notice)+'</p>':"")+'</div>';
  }
  const bindings=new WeakMap();
  function bind(container,state,h) {
    if(bindings.has(container)) return bindings.get(container);
    const m=session(state);
    function applyPaperStyle(scope) {
      const paper=scope.querySelector?.("[data-dz-doc-paper]");
      if(paper) paper.style.borderColor=/^#[0-9a-f]{6}$/i.test(m.paper.cor)?m.paper.cor:"#10263a";
    }
    applyPaperStyle(container);
    function current(el){return el.closest("[data-dz-document-fidelity]");}
    function refresh(view) {
      const template=container.ownerDocument.createElement("template");
      template.innerHTML=render(view.dataset.dzDocumentFidelity,state,h);
      const next=template.content.firstElementChild;
      if(next) {view.replaceWith(next);applyPaperStyle(next);}
      return next;
    }
    function input(e) {
      const el=e.target, view=current(el);
      if(!view || !container.contains(view)) return;
      const key=el.dataset.dzDocField;
      if(!key) return;
      const value=el.value;
      if(key.startsWith("question:")) {
        const index=Number(key.slice(9));
        if(!Number.isInteger(index)||index<0||index>=m.columns.length) return;
        if(m.columns[index]!==value) {
          for(const answer of Object.keys(m.answers)) if(answer.startsWith(index+":")) delete m.answers[answer];
          if(m.edit?.startsWith(index+":")) {m.edit=null;m.response="";}
          m.columns[index]=value;
        }
      }
      else if(key==="response") m.response=value;
      else if(key==="script-name") m.scriptName=value;
      else if(key==="script-steps") m.scriptSteps=value;
      else if(Object.hasOwn(m.paper,key)) {
        m.paper[key]=value;
        const paper=view.querySelector("[data-dz-doc-paper]");
        if(paper) {
          const template=container.ownerDocument.createElement("template");
          template.innerHTML=render("timbrado",state,h);
          const next=template.content.querySelector("[data-dz-doc-paper]");
          if(next) {paper.replaceWith(next);applyPaperStyle(view);}
        }
      }
    }
    function change(e) {
      const el=e.target, view=current(el);
      if(!view || !container.contains(view)) return;
      if(el.matches("[data-dz-doc-logo]")) {
        const file=el.files?.[0];
        if(!file) return;
        if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>2*1024*1024) {
          m.notice="Escolha uma imagem PNG, JPEG ou WebP de até 2 MB."; refresh(view); return;
        }
        const reader=new root.FileReader();
        reader.onload=()=>{ if(typeof reader.result==="string") {m.paper.logo=reader.result; m.notice="Logotipo carregado nesta sessão."; if(view.isConnected) refresh(view);} };
        reader.onerror=()=>{m.notice="Não foi possível ler a imagem."; if(view.isConnected) refresh(view);};
        reader.readAsDataURL(file);
      } else if(el.tagName==="SELECT") input(e);
    }
    function click(e) {
      const el=e.target.closest("[data-dz-doc-action]"), view=el&&current(el);
      if(!view || !container.contains(view)) return;
      e.preventDefault();
      const key=el.dataset.dzDocAction;
      m.notice="";
      if(key==="column") {m.columns.push(""); m.edit=null;}
      else if(key.startsWith("page:")) {m.page=Number(key.slice(5)); m.edit=null;}
      else if(key==="close") m.page=null;
      else if(key.startsWith("answer:")) {
        m.edit=key.slice(7); m.response=m.answers[m.edit]||"";
      } else if(key==="save-answer") {
        if(!m.edit || !m.columns[Number(m.edit.split(":")[0])]?.trim() || !m.response?.trim()) m.notice="Informe a pergunta e a resposta após conferir a página.";
        else {m.answers[m.edit]=m.response.trim(); m.edit=null; m.notice="Resposta registrada nesta sessão.";}
      } else if(key==="presentation") m.presentation=1;
      else if(key==="next-slide") m.presentation=Math.min(6,(m.presentation||0)+1);
      else if(key.startsWith("script:")) {m.selected=Number(key.slice(7));}
      else if(key==="create") {
        if(!m.scriptName?.trim()||!m.scriptSteps?.trim()) m.notice="Preencha o nome e os passos.";
        else {
          m.custom.push([m.scriptName.trim().slice(0,60),"Roteiro do escritório",m.scriptSteps.trim()]);
          m.scriptName=""; m.scriptSteps=""; m.notice="Roteiro criado nesta sessão.";
          const next=refresh(view);
          const target=next?.querySelector("[role=status]");
          if(target) {target.tabIndex=-1;target.focus();}
          return;
        }
      } else if(key.startsWith("color:") && colors.includes(key.slice(6))) m.paper.cor=key.slice(6);
      else if(key==="premissa") {m.confirmed.push("premissa"); m.notice="Premissa confirmada nesta sessão.";}
      else if(key==="save-paper") {m.saved={...m.paper}; m.notice="Timbre salvo nesta sessão.";}
      else if(key==="print") {
        const paper=view.querySelector("[data-dz-doc-paper]");
        if(!paper) return;
        const doc=container.ownerDocument, frame=doc.createElement("iframe");
        frame.title="Impressão do papel timbrado";
        frame.style.cssText="position:fixed;width:0;height:0;border:0";
        doc.body.appendChild(frame);
        const target=frame.contentDocument;
        if(!target || !frame.contentWindow) {frame.remove(); return;}
        target.title="Papel timbrado";
        target.body.appendChild(target.importNode(paper,true));
        frame.contentWindow.addEventListener("afterprint",()=>frame.remove(),{once:true});
        frame.contentWindow.focus();
        frame.contentWindow.print();
        return;
      }
      else if(key==="word") {
        const paper=view.querySelector("[data-dz-doc-paper]");
        if(paper) {
          const blob=new root.Blob(['<!doctype html><html><meta charset="utf-8"><body>',paper.outerHTML,'</body></html>'],{type:"application/msword"});
          const url=root.URL.createObjectURL(blob), a=container.ownerDocument.createElement("a");
          a.href=url; a.download="timbre-exemplo.doc"; a.click();
          root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
          m.notice="Arquivo de exemplo gerado em HTML compatível com Word (.doc).";
          refresh(view);
        }
        return;
      } else if(key==="import") {
        const file=container.ownerDocument.createElement("input");
        file.type="file"; file.accept=".doc,.docx";
        file.addEventListener("change",()=>{
          if(file.files?.length) {
            m.notice="Arquivo selecionado. A importação de Word depende do editor integrado.";
            if(view.isConnected) refresh(view);
          }
        },{once:true});
        file.click(); return;
      }
      const next=refresh(view);
      const target=Array.from(next?.querySelectorAll("[data-dz-doc-action]")||[]).find(b=>b.dataset.dzDocAction===key);
      if(target) target.focus();
      else {const heading=next?.querySelector("h1"); if(heading){heading.tabIndex=-1; heading.focus();}}
    }
    container.addEventListener("input",input);
    container.addEventListener("change",change);
    container.addEventListener("click",click);
    const dispose=()=>{container.removeEventListener("input",input); container.removeEventListener("change",change); container.removeEventListener("click",click); bindings.delete(container);};
    bindings.set(container,dispose);
    return dispose;
  }
  render.bind=bind;
  render.routes=Object.freeze([...routes]);
  root.DZDocumentFidelity=render;
})(typeof window!=="undefined"?window:globalThis);
