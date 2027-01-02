(() => {
  "use strict";
  const { ritos, areas } = window.DZTribunalDados;
  const ondas = [
    ["Piloto", [["Consumidor"],["Juizado Especial Cível","Consumidor"]]],
    ["1ª onda", [["Trabalhista"],["Civil","Civil e processual civil"],["Bancário"],["Securitário"]]],
    ["2ª onda", [["Previdenciário"],["Saúde suplementar","Saúde e médico"],["Imobiliário","Imobiliário e condominial"],["Trânsito","Trânsito e transporte"]]],
    ["3ª onda", [["Tributário","Tributário e aduaneiro"],["Administrativo","Administrativo, licitações e servidores"],["Recuperação judicial","Empresarial, societário, recuperação e falência"],["Direito Médico","Saúde e médico"]]],
    ["4ª onda", [["Família","Família e sucessões"],["Sucessões","Família e sucessões"],["Infância e adolescência"],["Pessoa com deficiência"],["Educacional"],["Digital","Digital e proteção de dados"],["Constitucional","Constitucional e tribunais superiores"],["Regulatório","Regulatório, energia e minerário"],["Urbanístico"],["Propriedade intelectual"],["Agrário"],["Ambiental"],["Animal"]]],
    ["5ª onda", [["Penal","Penal e processual penal"],["Violência doméstica"],["Eleitoral"],["Militar","Militar e disciplinar"],["Direitos humanos","Direitos humanos, povos indígenas e comunidades tradicionais"],["Povos indígenas e comunidades tradicionais","Direitos humanos, povos indígenas e comunidades tradicionais"],["Migratório","Internacional e migratório"],["Concorrencial"],["Energia","Regulatório, energia e minerário"],["Minerário","Regulatório, energia e minerário"],["Marítimo","Marítimo, portuário e aeronáutico"],["Desportivo"],["Arbitragem","Arbitragem e mediação"]]],
    ["6ª onda", [["Contratual"],["Societário e aquisições","Empresarial, societário, recuperação e falência"],["Compliance","Compliance e integridade"],["Terceiro setor"],["Startups","Startups e inovação"],["Notarial","Notarial e registral"],["Financeiro público","Financeiro público e orçamentário"],["Internacional","Internacional e migratório"],["Entretenimento","Entretenimento, mídia e moda"],["Registro de propriedade intelectual","Propriedade intelectual"]]]
  ];
  let numero = 0;
  const catalogo = ondas.flatMap(([onda, itens]) => itens.map(([nome, base]) => ({
    rota: "area/" + (++numero), nome, onda, dados: areas.find(a => a.n === (base || nome))
  })));
  const relacoes = [
    [/Consumidor|Juizado/, ["tv01","tv02","tv17"]],
    [/Trabalhista/, ["tv07","tv02"]],
    [/Tribut/, ["tv08"]], [/Previd/, ["tv09","tv17"]],
    [/Administrativo|Militar|Compliance/, ["tv10"]],
    [/Penal/, ["tv04","tv05","tv16"]], [/Violência/, ["tv04","tv16"]],
    [/Eleitoral/, ["tv11"]], [/Arbitragem|Contratual/, ["tv13","tv12"]],
    [/Constitucional/, ["tv15","tv14"]], [/Desportivo/, ["tv13","tv07"]],
    [/Família/, ["tv12","tv02"]]
  ];
  const memoria = new WeakMap();
  const sessao = id => {
    const state=atual.state;
    if(!memoria.has(state)) memoria.set(state,new Map());
    const contexto=state.tribunalCaseContext ? ["caso",state.caseId] : ["geral"];
    const sessoes=memoria.get(state), chave=JSON.stringify([contexto,id]);
    if(!sessoes.has(chave)) sessoes.set(chave,{
    etapa: -1, pausa: false, revisao: false, conferida: false, concluida: false,
    checks: [false,false,false], falas: [], caminhos: [], aceitos: [], aviso: "", jurados: [],
    achados: [], rascunhos: {}, pergunta: null
    });
    return sessoes.get(chave);
  };
  const achadosCatalogo = [
    {id:"tv17-quesito-4", titulo:"Quesito 4", referencia:"fls. 8", descricao:"Ficou sem resposta"},
    {id:"tv17-metodo", titulo:"Método", referencia:"fls. 6", descricao:"Não informado"}
  ];
  const perguntas = [
    "O que aconteceu depois do primeiro conserto?",
    "Qual documento registra a segunda visita?",
    "Quando a cliente comunicou o defeito?",
    "Não é verdade que a loja escondeu o defeito?",
    "Treinar a testemunha para dizer que avisou a loja"
  ];
  let atual = null;
  const jurados = [
    "Não entendi a diferença entre defeito e mau uso.",
    "Qual foi a ordem das duas visitas?",
    "Onde está o registro da comunicação?",
    "A expressão vício do produto precisa de explicação.",
    "Quem realizou o segundo conserto?",
    "O que o laudo efetivamente descreve?",
    "O pedido foi explicado com clareza?"
  ];
  const classificar = texto => {
    const t = texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    if (/trein|ensai|combinar|mentir|forjar|fabricar/.test(t)) return ["Recusado", "Não é permitido orientar testemunha a alterar ou ensaiar seu relato."];
    if (/nao e verdade|correto que|concorda que|o senhor nao|obvio|certamente/.test(t)) return ["Induz a resposta", "Reformule de modo aberto, sem sugerir a resposta."];
    return ["Revisão humana", "A pergunta precisa de objetivo, fonte e conferência do advogado."];
  };
  const rotaRito = id => "sessao/" + id;
  const botão = (acao, rotulo, cls = "btn-secondary", valor = "") =>
    '<button type="button" class="' + escAtual(cls) + '" data-dz-tv="' + escAtual(acao) + '" data-value="' + escAtual(valor) + '">' + escAtual(rotulo) + '</button>';
  function escAtual(v) { return atual.h.esc(String(v)); }
  function render(route, state, h) {
    const { title, box, table, go, act, page, esc } = h;
    const aviso = texto => '<p role="note" class="lead">' + esc(texto) + '</p>';
    const linkRito = id => { const r = ritos.find(x => x.id === id); return go(rotaRito(id),r.n); };
    const acoes = (...itens) => '<div class="actions">' + itens.join(" ") + '</div>';
    const cab = (t, sub, action = "") => title(t, sub, action);
    const caixa = (t, corpo) => box(t, corpo);
    const jur = () => caixa("Conselho de jurados simulado",
      aviso("Sete leituras de pessoas leigas. Ninguém vota, não há contagem nem tendência.") +
      jurados.map((j,i) => '<p><strong>Leitura ' + (i+1) + '</strong> · ' + esc(j) + ' ' +
        botão("jurado",sessao("tv05").jurados.includes(i) ? "Anotado" : "Anotar para explicar","btn-secondary",String(i)) + '</p>').join(""));
    const pergunta = () => caixa("Preparar perguntas para interrogatório e inquirição",
      '<label>Quem será ouvido <select id="dz-tv-quem">' +
      ["Testemunha","Técnico da loja","Parte contrária","Vítima","Acusado","Perito"].map(x=>'<option>'+esc(x)+'</option>').join("") +
      '</select></label><label>Sua pergunta <textarea id="dz-tv-pergunta" rows="3" placeholder="O que aconteceu depois do primeiro conserto?"></textarea></label>' +
      acoes(botão("perguntar","Testar a pergunta"),botão("exemplo","Pergunta que induz","btn-secondary","3"),botão("exemplo","Pedido proibido","btn-secondary","4")) +
      (sessao("tv16").pergunta ? '<p role="status"><strong>' + esc(sessao("tv16").pergunta[0]) + '</strong> · ' + esc(sessao("tv16").pergunta[1]) + '</p>' : "") +
      table(["Pergunta","Objetivo","Página","Risco"], [
        ["O que o senhor encontrou na segunda visita?","Mostrar que o defeito voltou","fls. 41","Baixo"],
        ["Quem instalou o aparelho?","Examinar hipótese de mau uso","Não consta","Revisar"]
      ]));
    const detalhe = r => {
      const s = sessao(r.id);
      const status = s.concluida ? "Concluída" : s.revisao ? "Em revisão" : s.pausa ? "Pausada" : s.etapa < 0 ? "Preparada" : "Em andamento";
      const fases = '<ol>' + r.fases.map((f,i)=>'<li' + (i===s.etapa?' aria-current="step"':"") + '>' + esc(f) + (i<s.etapa || s.concluida ? " · Conferida" : "") + '</li>').join("") + '</ol>';
      const participantes = caixa("Quem participa",r.sempre.map(x=>'<p>'+esc(x)+' · Sempre</p>').join("") +
        '<details><summary>Quando couber</summary>'+r.cabe.map(x=>'<p>'+esc(x)+'</p>').join("")+'</details><p>A conferência automática não é personagem.</p>');
      let sala;
      if (s.etapa < 0) {
        sala = caixa("Antes de começar", '<p>'+esc(r.depende)+'</p>' +
          ["Conferi os documentos exigidos e a integridade dos autos","Conferi o cabimento deste rito e o sigilo","Conferi o limite de gasto ilustrativo de R$ 5,00"].map((x,i)=>
            '<p><label><input type="checkbox" data-dz-tv-check="'+i+'" '+(s.checks[i]?"checked":"")+'> '+esc(x)+'</label></p>').join("") +
          acoes(botão("iniciar","Conferi, começar a sessão","btn-primary")));
      } else if (s.concluida) {
        sala = caixa("Sessão concluída",aviso("Conferência realizada e confirmação do advogado registrada.") +
          acoes(go("ata/"+r.id,"Abrir a ata simulada")));
      } else if (s.revisao) {
        sala = caixa("Conferência antes da ata",aviso("Confira páginas, citações e contradições antes de confirmar.") +
          acoes(s.conferida ? botão("confirmar","Confirmar e concluir","btn-primary") : botão("auditar","Conferir","btn-primary")));
      } else {
        sala = caixa("Sessão",'<p><strong>Fase atual · '+esc(r.fases[s.etapa])+'</strong></p>' +
          '<p>'+esc(r.regras)+'</p>' +
          s.falas.filter(f=>f.etapa===s.etapa).map(f=>'<p><strong>Você</strong> · '+esc(f.texto)+'</p>').join("") +
          (s.pausa ? "" : '<label>Sua fala <textarea id="dz-tv-fala" rows="2">'+esc(s.rascunhos[s.etapa]||"")+'</textarea></label>' + acoes(botão("falar","Falar"),botão("objetar","Fazer objeção"))) +
          acoes(botão("pausar",s.pausa?"Retomar":"Pausar"),
            ...(s.pausa ? [] : [botão("avancar",s.etapa===r.fases.length-1?"Terminar as falas":"Próxima fase","btn-primary")]),
            ...(s.etapa>0 ? [botão("voltar","Voltar uma fase")] : [])));
      }
      const controlesJuri = r.id === "tv05" && s.etapa >= 0 && !s.concluida
        ? caixa("Conferências do plenário",
          (s.etapa === 0 ? '<p>Laudo juntado 12 dias antes. Foto juntada 1 dia antes.</p>' + acoes(botão("juri-documentos","Conferir antecedência")) : "") +
          (s.etapa === 5 ? '<p>Confira materialidade, autoria ou participação, absolvição e quesitos condicionais conforme a pronúncia.</p>' + acoes(botão("juri-quesitos","Conferir ordem dos quesitos")) : "") +
          (s.etapa === 2 || s.etapa === 3 ? jur() : "")) : "";
      return cab(r.n,"Sessão simulada · "+status+(h.caseTitle?" · "+h.caseTitle:""),go("tribunal","Trocar o rito")) +
        aviso("Simulação para preparar o advogado. Sem decisão, voto ou previsão de resultado.") +
        caixa("Fases",fases) + sala + controlesJuri +
        (s.aviso ? '<p role="status">'+esc(s.aviso)+'</p>' : "") +
        participantes + caixa("Antes de começar, precisa de",'<p>'+esc(r.depende)+'</p>') +
        caixa("Regras deste rito",'<p>'+esc(r.regras)+'</p>') +
        caixa("O que esta sessão entrega",'<p>'+esc(r.conclui)+'</p>') +
        (s.caminhos.length ? caixa("Caminhos guardados",s.caminhos.map(c=>'<p>Retorno de '+esc(r.fases[c.etapa])+' · '+c.falas+' falas registradas</p>').join("")) : "") +
        (r.id==="tv05" ? jur() : "") + (r.id==="tv16" ? pergunta() : "") +
        (r.id==="tv17" ? caixa("Quadro do laudo",table(["O que examinar","Achado","Página","Destino"],[
          ["Quesito 4","Ficou sem resposta","8",botão("achado","Pedir esclarecimento","btn-secondary","Quesito 4 · fls. 8")],
          ["Método","Não informado","6",botão("achado","Anotar impugnação","btn-secondary","Método · fls. 6")]
        ])) : "");
    };
    if (route==="tribunal") return cab("DZ23 Tribunal Virtual","Escolha a sessão. Os papéis simulados ajudam a preparar o caso.") +
      aviso("Os papéis simulados não votam, não decidem e não preveem o resultado.") +
      caixa("Acessos rápidos",acoes(go("sessao/tv05","Tribunal do Júri completo"),go("jurados","Jurados simulados"),
        go("sessao/tv16","Interrogatório e inquirição"),go("sessao/tv01","Corte simulada completa"))) +
      caixa("Todas as sessões",table(["Sessão","Fases","Situação"],ritos.map(r=>[linkRito(r.id),r.fases.length+" fases",sessao(r.id).concluida?"Concluída":"Preparada"])));
    if (route==="caso/tribunal") return detalhe(ritos[0]);
    if (route==="jurados") return cab("Jurados simulados","Servem para falar mais claro no plenário.") + jur() + acoes(go("sessao/tv05","Abrir o Tribunal do Júri"));
    if (route==="areas") return cab("Áreas do Direito","50 áreas. Abra uma para ver peças, prazos, provas e cuidados.") +
      aviso("Conteúdo de demonstração. Nenhuma área está liberada para uso com cliente.") +
      ondas.map(([o])=>caixa(o,acoes(...catalogo.filter(a=>a.onda===o).map(a=>go(a.rota,a.nome))))).join("") +
      caixa("Os cinco estados de cada área","<p>Planejada · Implementada · Testada · Homologada · Liberada</p>");
    const area = catalogo.find(a=>a.rota===route);
    if (area && area.dados) {
      const d=area.dados, ids=(relacoes.find(([re])=>re.test(area.nome))||[null,["tv06","tv03","tv02"]])[1];
      const linhas = (nomes,vals)=>nomes.map((n,i)=>'<p><strong>'+esc(n)+'</strong> · '+esc(vals[i])+'</p>').join("");
      return cab(area.nome,area.onda+". O que o programa traz para esta área.") +
        aviso("Só demonstração. Ainda não liberada para uso com cliente.") + '<p role="status" data-dz-tv-nota></p>' +
        acoes(botão("area-caso","Abrir caso nesta área","btn-primary",area.nome),go("areas","Ver todas as áreas")) +
        caixa("Trabalho",linhas(["Na Justiça","Fora da Justiça","Consultivo","Ritos","Quem participa"],d.a)) +
        caixa("Peças e regras",linhas(["Peças","Documentos","Fontes","Prazos","Cálculos"],d.b)) +
        caixa("Provas e cuidados",linhas(["Provas","Riscos","O que a IA não faz","Proteção","Para ser liberada"],d.c)) +
        caixa("Sessões do Tribunal Virtual para esta área",acoes(...ids.map(linkRito))) +
        aviso("O especialista da área confere, corrige e assina antes de liberar.");
    }
    const match = /^(sessao|ata)\/(tv\d\d)$/.exec(route);
    const r=match && ritos.find(x=>x.id===match[2]);
    if (!r) return null;
    if (match[1]==="sessao") return detalhe(r);
    const s=sessao(r.id);
    if (!s.concluida) return cab("A sessão ainda não terminou","A ata aparece depois da conferência e confirmação.") + acoes(go(rotaRito(r.id),"Voltar à sessão"));
    return cab("Ata da sessão","Só o que o advogado aceitar entra no quadro estratégico.",botão("imprimir","Imprimir ou salvar em PDF","btn-primary")) +
      '<article class="card"><strong>SIMULAÇÃO · ATA SIMULADA</strong><h2>'+esc(r.n)+'</h2>' +
      r.fases.map((f,i)=>'<p><strong>'+esc(f)+'</strong> · Fase percorrida.</p>'+s.falas.filter(x=>x.etapa===i).map(x=>'<p>Advogado · '+esc(x.texto)+'</p>').join("")).join("") +
      '<p>Resultado do ensaio · '+esc(r.conclui)+'.</p><p>Documento de treino, sem valor jurídico.</p></article>' +
      (s.achados.length ? caixa("Achados anotados",s.achados.map(a=>'<p><strong>'+esc(a.id)+'</strong> · '+esc(a.titulo)+' · '+esc(a.descricao)+' · '+esc(a.referencia)+'</p>').join("")) : "") +
      caixa("Achados",["Ponto a esclarecer","Documento que falta"].map((x,i)=>'<p>'+esc(x)+' · '+botão("aceitar",s.aceitos.includes(i)?"No quadro do caso":"Aceitar","btn-secondary",String(i))+'</p>').join("") +
      acoes(go("caso/quadro","Ver o quadro estratégico")));
  }

  function contexto(el) {
    const raiz = el.closest("[data-dz-tv-root]");
    if (!raiz || !atual) return null;
    return raiz;
  }
  function atualizar(raiz) {
    const active=typeof document!=="undefined"?document.activeElement:null;
    const focus=active && raiz.contains?.(active) ? {
      id:active.id, action:active.dataset?.dzTv, value:active.dataset?.value,
      start:active.selectionStart, end:active.selectionEnd
    } : null;
    raiz.innerHTML = render(raiz.dataset.dzTvRoot, atual.state, atual.h) || "";
    if(focus && raiz.querySelector) {
      const target=focus.id ? raiz.querySelector("#"+focus.id) :
        [...(raiz.querySelectorAll?.("[data-dz-tv]")||[])].find(b=>b.dataset.dzTv===focus.action && b.dataset.value===focus.value);
      const next=target || raiz.querySelector("h1");
      if(next) {
        if(!target) next.tabIndex=-1;
        next.focus?.();
        if(target && typeof focus.start==="number") target.setSelectionRange?.(focus.start,focus.end);
      }
    }
  }
  function ritoDaRaiz(raiz) {
    const rota = raiz.dataset.dzTvRoot;
    return rota === "caso/tribunal" ? ritos[0] : ritos.find(r => rota === "sessao/"+r.id || rota === "ata/"+r.id);
  }
  function registrar() {
    if (typeof document === "undefined") return;
    document.addEventListener("input", event => {
      const el=event.target, raiz=contexto(el), r=raiz && ritoDaRaiz(raiz);
      if(r && el.id==="dz-tv-fala" && sessao(r.id).etapa>=0)
        sessao(r.id).rascunhos[sessao(r.id).etapa]=el.value;
    });
    document.addEventListener("change", event => {
      const el = event.target;
      if (!el || !el.matches("[data-dz-tv-check]")) return;
      const raiz = contexto(el), r = raiz && ritoDaRaiz(raiz);
      if (r) sessao(r.id).checks[Number(el.dataset.dzTvCheck)] = el.checked;
    });
    document.addEventListener("click", event => {
      const el = event.target.closest && event.target.closest("[data-dz-tv]");
      if (!el) return;
      const raiz = contexto(el);
      if (!raiz) return;
      event.preventDefault();
      event.stopPropagation();
      const acao = el.dataset.dzTv, valor = el.dataset.value;
      const r = ritoDaRaiz(raiz) || ritos.find(x => x.id === "tv05");
      const s = sessao(r.id);
      const draft=raiz.querySelector("#dz-tv-fala");
      if(draft && s.etapa>=0) s.rascunhos[s.etapa]=draft.value;
      const avisar = texto => { s.aviso = texto; };
      s.aviso = "";
      if (acao === "iniciar") {
        if (s.etapa < 0 && s.checks.every(Boolean)) { s.etapa = 0; s.pausa = false; }
        else avisar("Confira os três itens antes de começar.");
      } else if (acao === "pausar") {
        if (s.etapa >= 0 && !s.revisao && !s.concluida) s.pausa = !s.pausa;
      } else if (acao === "avancar") {
        if (s.etapa >= 0 && !s.pausa && !s.revisao && !s.concluida) {
          if (r.id === "tv05" && s.etapa === 0 && !s.juriConferido) {
            avisar("Confira a antecedência dos documentos antes de entrar no plenário.");
          } else if (r.id === "tv05" && s.etapa === 5 && !s.quesitosConferidos) {
            avisar("Confira a ordem dos quesitos antes de fechar.");
          } else if (s.etapa === r.fases.length-1) s.revisao = true;
          else s.etapa++;
        }
      } else if (acao === "voltar") {
        if (s.etapa > 0 && !s.concluida) {
          s.caminhos.push({etapa:s.etapa, falas:s.falas.length, registro:s.falas.map(f=>({...f}))});
          s.etapa--; s.pausa=false; s.revisao=false; s.conferida=false;
          s.falas=s.falas.filter(f=>f.etapa<=s.etapa);
          s.juriConferido=false; s.quesitosConferidos=false;
        }
      } else if (acao === "auditar") {
        if (s.revisao && s.etapa === r.fases.length-1) { s.conferida=true; avisar("Conferência demonstrativa concluída. Confira os achados antes de confirmar."); }
      } else if (acao === "confirmar") {
        if (s.revisao && s.conferida) { s.concluida=true; s.revisao=false; }
        else avisar("A conferência deve ocorrer antes da confirmação.");
      } else if (acao === "falar" || acao === "objetar") {
        const campo = raiz.querySelector("#dz-tv-fala");
        const texto = campo ? campo.value.trim() : "";
        if (s.etapa >= 0 && !s.pausa && !s.revisao && !s.concluida) {
          if (!texto) avisar("Escreva sua fala ou objeção antes de registrar.");
          else {
            const [tipo, motivo] = classificar(texto);
            if (tipo === "Revisão humana") {
              s.falas.push({etapa:s.etapa, texto:acao==="objetar" ? "Objeção · "+texto : texto, aviso:""});
              s.rascunhos[s.etapa]="";
              if(campo) campo.value="";
            }
            if (tipo !== "Revisão humana") avisar(tipo+" · "+motivo);
          }
        }
      } else if (acao === "perguntar" || acao === "exemplo") {
        const campo = raiz.querySelector("#dz-tv-pergunta");
        const texto = acao === "exemplo" ? perguntas[Number(valor)] : (campo ? campo.value.trim() : "");
        sessao("tv16").pergunta = texto ? classificar(texto) : ["Revisão humana","Escreva uma pergunta para testar."];
        if (campo && acao === "exemplo") campo.value=texto;
      } else if (acao === "jurado") {
        const j = sessao("tv05"), i = Number(valor);
        if (Number.isInteger(i) && i>=0 && i<7 && !j.jurados.includes(i)) j.jurados.push(i);
      } else if (acao === "juri-documentos") {
        if (s.etapa===0 && !s.pausa) { s.juriConferido=true; avisar("Laudo exibido. Foto juntada um dia antes recusada no exemplo por falta de antecedência."); }
      } else if (acao === "juri-quesitos") {
        if (s.etapa===5 && !s.pausa) { s.quesitosConferidos=true; avisar("Quesitos condicionais conferidos para este ensaio."); }
      } else if (acao === "aceitar") {
        const i=Number(valor);
        if (s.concluida && [0,1].includes(i) && !s.aceitos.includes(i)) s.aceitos.push(i);
      } else if (acao === "achado") {
        const achado=achadosCatalogo.find(a=>valor.startsWith(a.titulo+" · "));
        if(achado && !s.achados.some(a=>a.id===achado.id)) s.achados.push({...achado});
        avisar("Anotação incluída no roteiro demonstrativo.");
      } else if (acao === "area-caso") {
        document.dispatchEvent(new CustomEvent("dz-tribunal-abrir-caso", {detail:valor}));
        return;
      } else if (acao === "imprimir") {
        if (s.concluida && typeof window.print === "function") window.print();
        return;
      }
      if (acao === "perguntar" || acao === "exemplo") {
        const campo=raiz.querySelector("#dz-tv-pergunta"), texto=campo ? campo.value : "";
        const quem=raiz.querySelector("#dz-tv-quem")?.value;
        atualizar(raiz);
        const novo=raiz.querySelector("#dz-tv-pergunta"), seletor=raiz.querySelector("#dz-tv-quem");
        if (novo) novo.value=texto;
        if (seletor && quem) seletor.value=quem;
      } else atualizar(raiz);
    });
  }
  window.DZTribunalViews = function(route, state, helpers) {
    if (typeof route !== "string" || !/^(tribunal|caso\/tribunal|jurados|areas|area\/\d+|(?:sessao|ata)\/tv\d\d)$/.test(route)) return null;
    atual = {state, h:helpers};
    const html = render(route,state,helpers);
    if (html === null) return null;
    return '<section data-dz-tv-root="'+helpers.esc(route)+'">'+html+'</section>';
  };
  window.DZTribunalViews.routes = [
    ["tribunal","Tribunal Virtual"], ["caso/tribunal","Tribunal Virtual"], ["jurados","Jurados simulados"], ["areas","Áreas do Direito"],
    ...ritos.flatMap(r=>[["sessao/"+r.id,r.n],["ata/"+r.id,"Ata simulada - "+r.n]]),
    ...catalogo.map(a=>[a.rota,a.nome])
  ];
  registrar();
})();
