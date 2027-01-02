/* Telas locais da demonstração AP-19d. Nenhuma operação acessa serviços. */
(function (root) {
  "use strict";
  const officeNames = {
    prazos:"Prazos", agenda:"Agenda", publicacoes:"Publicações e andamentos",
    pericias:"Audiências e perícias", tarefas:"Tarefas e fluxos", audiencia:"Modo audiência",
    clientes:"Clientes", consulta:"Consulta inicial", barreira:"Conflito de interesses",
    procuracoes:"Procurações", autorizacoes:"Autorizações", atendimento:"Atendimento",
    contatos:"Relacionamento", relatorio:"Relatório ao cliente", precedentes:"Precedentes e teses",
    calculos:"Correção e juros", recursos:"Recursos", execucao:"Execução", acordos:"Acordos",
    encerramento:"Encerramento", financeiro:"Financeiro", custas:"Custas", diligencias:"Diligências",
    documentos:"Documentos do escritório", equipes:"Equipes", gestao:"Gestão",
    teses:"Memória de teses", orgaos:"Dados por tribunal", impacto:"Mudança na lei", sustentacao:"Sustentação oral"
  };
  const configNames = {
    ia:"Contas de IA", modelos:"Escolha automática", custo:"Custo de um processo",
    perfil:"Perfil e segurança", conectados:"Programas conectados", contas:"Contas e computadores", sigilo:"Travas de sigilo", roubo:"Se roubarem o computador",
    escritorios:"Outro escritório", servidor:"Servidor do escritório", livre:"Livre para usar",
    word:"Suplemento do Word", ferramentas:"Ferramentas extras", ajuda:"Ajuda",
    integracoes:"Integrações", pessoas:"Pessoas e papéis", copia:"Cópia e restauração",
    atualizacao:"Atualização", auditoria:"Auditoria", dados:"Exportar e eliminar dados",
    sobre:"Sobre o programa"
  };
  const officeGroups = [
    ["Dia a dia","prazos agenda publicacoes pericias tarefas audiencia"],
    ["Clientes","clientes consulta barreira procuracoes autorizacoes atendimento contatos relatorio"],
    ["Processo","precedentes calculos recursos sustentacao execucao acordos encerramento"],
    ["Gestão","financeiro custas diligencias documentos equipes gestao teses orgaos impacto"]
  ];
  // Linhas são exemplos da prévia. O último item opcional indica uma ação local ou rota.
  const rows = {
    biblioteca:[["Réplica, produto com defeito","Modelo em Word","12 casos","08/03","@estudio"],
      ["Petição inicial, cobrança indevida","Modelo em Word","9 casos","02/03","@estudio"],
      ["Contrato de honorários","Modelo em Word","21 casos","14/02","@estudio"],
      ["Tabela de custas do escritório","Planilha","4 casos","10/01","@escritorio/calculos"]],
    regras:[["Multa por atraso","2%","Até 5%","Acima de 5%"],["Foro","Cidade do cliente","Capital do estado","Fora do estado"],["Prazo de aviso","30 dias","60 dias","Sem saída antecipada"]],
    "contratos/analise":[["Multa por atraso","8% sobre a parcela","Até 5%","Fora da regra"],["Foro","Cidade do cliente","Cidade do cliente","De acordo"],["Proteção de dados","Ausente","Obrigatória","Cláusula ausente"],["Renovação","Automática no anexo 2","Aviso de 30 dias","Conferir"]],
    "contratos/clausulas":[["Confidencialidade","4","Marina Reis"],["Proteção de dados","2","Marina Reis"],["Reajuste anual","3","Rafael Lima"]],
    "contratos/versoes":[["Multa","5%","8%","O cliente paga mais em caso de atraso"],["Anexo 2","Sem renovação","Renovação automática","Continua se ninguém avisar"]],
    "contratos/vigencia":[["Prestação de serviços","Avisar que não renova","30/04/2027","!Confirmar"],["Aluguel da sede","Reajuste","01/06/2027","!Confirmar"],["Licença de software","Fim da garantia","15/07/2027","Confirmado"]],
    "escritorio/prazos":[["12/03, sexta","Réplica","Helena Duarte","Confirmado"],["12/03, sexta","Recurso inominado","Pedro Alves","Confirmado"],["22/03, segunda","Manifestação","Rita Campos","!Confirmar"]],
    "escritorio/agenda":[["09/03","9h","Cliente nova"],["17/03","14h","Reunião"],["24/03","10h","@escritorio/audiencia"]],
    "escritorio/publicacoes":[["10/03","Rita Campos","Intimação para manifestação","@escritorio/prazos"],["09/03","Lúcia Nunes","Audiência marcada","@escritorio/agenda"]],
    "escritorio/pericias":[["24/03, 10h","Audiência","Lúcia Nunes","Confirmar 1 testemunha"],["02/04, 9h","Perícia","José Exemplo","Enviar quesitos"],["20/04","Entrega do laudo","José Exemplo","Avisar o assistente técnico"]],
    "escritorio/tarefas":[["Revisar réplica de Helena","Marina Reis","Hoje","!Concluir"],["Pedir comprovante da fatura","Rafael Lima","Amanhã","!Concluir"],["Juntar procuração de Carlos","Rafael Lima","15/03","!Concluir"]],
    "escritorio/clientes":[["Helena Duarte","1 em andamento","Sem conflito"],["Carlos Mota","1 em andamento","Sem conflito"],["Loja Modelo Ltda.","Consulta inicial","Conferir"]],
    "escritorio/procuracoes":[["Helena Duarte","Gerais e para fazer acordo","Sem data final","Em ordem"],["Carlos Mota","Só gerais","Sem data final","Falta poder para acordo"],["Rita Campos","Substabelecida com reserva","31/12/2027","Em ordem"]],
    "escritorio/documentos":[["Contrato de Helena Duarte","Honorários","5 anos após o fim do caso","Guardado"],["Nota fiscal original","Papel, armário 2","Devolver à cliente","!Registrar devolução"],["Autos de caso encerrado","Encerrado","Prazo vencido","!Pedir descarte"],["Processo com guarda obrigatória","Bloqueado","Sem data","Não pode ser descartado"]],
    "escritorio/equipes":[["Marina Reis","18","4","Rafael Lima"],["Rafael Lima","14","3","!Definir"]],
    "escritorio/atendimento":[["Helena Duarte, 10/03","Perguntou se já pode comprar outra geladeira","!Aprovar resposta"],["Carlos Mota, 09/03","Enviou extratos","Registrado"],["Rita Campos, 08/03","Pediu a data da audiência","Respondido"]],
    "escritorio/autorizacoes":[["Helena Duarte","Avisos por mensagem","02/02/2027","!Cancelar"],["Carlos Mota","Uso de IA nos documentos","20/02/2027","!Cancelar"]],
    "escritorio/barreira":[["Loja Modelo Ltda.","Tem o mesmo sócio de uma parte contrária","!Checar conflito"],["Helena Duarte","Nenhum vínculo encontrado","Sem conflito"]],
    "escritorio/financeiro":[["Rita Campos","Honorários, 2 de 4","15/03/2027","R$ 900,00","!Registrar recebimento"],["Carlos Mota","Honorários, 1 de 6","20/03/2027","R$ 1.500,00","!Registrar recebimento"]],
    "escritorio/custas":[["Preparo do recurso","Pedro Alves","14/03","R$ 210,00","!Anexar"],["Diligência","Rita Campos","20/03","R$ 45,00","Anexado"]],
    "escritorio/diligencias":[["Cópia no fórum","Correspondente Exemplo","14/03","R$ 80,00","!Conferir"],["Audiência de conciliação","Audiencista Exemplo","18/03","R$ 150,00","Aguardando"]],
    "escritorio/acordos":[["Lúcia Nunes","Informada pela advogada","!Registrar autorização","3, a primeira em 10/04"],["Rita Campos","Aceita","Autorizado","2 de 4 pagas"]],
    "escritorio/orgaos":[["Juizado de Exemplo","Produto com defeito","140","7 meses"],["Turma de Exemplo","Dano moral","62","5 meses"],["Vara de Exemplo","Cobrança","8","Poucos casos para mostrar"]],
    "escritorio/teses":[["Devolução após dois consertos","11 casos","3 casos"],["Dano moral por demora","4 casos","5 casos"]],
    "escritorio/relatorio":[["Contrato de frete","Defesa","Audiência em 05/04"],["Cobrança de fornecedor","Acordo","Assinar o termo"]],
    "escritorio/contatos":[["Loja Modelo Ltda.","Consulta marcada","15/03"],["João Exemplo","Proposta enviada","16/03"],["Helena Duarte","Cliente","Quando houver andamento"]]
  };
  const columns = {
    biblioteca:["Nome","Tipo","Usado em","Mudou"], regras:["Cláusula","Preferido","Aceitável","Recusar"],
    "contratos/analise":["Cláusula","O que diz","Regra do escritório","Situação"],
    "contratos/clausulas":["Cláusula","Versão","Aprovada por"], "contratos/versoes":["Trecho","Antes","Agora","O que muda"],
    "contratos/vigencia":["Contrato","Compromisso","Data","Situação"],
    "escritorio/prazos":["Prazo","O que fazer","Caso","Situação"], "escritorio/agenda":["Dia","Hora","Compromisso"],
    "escritorio/publicacoes":["Data","Caso","O que saiu","Próximo passo"], "escritorio/pericias":["Data","O quê","Caso","O que falta"],
    "escritorio/tarefas":["Tarefa","Responsável","Prazo","Situação"], "escritorio/clientes":["Cliente","Casos","Conflito de interesses"],
    "escritorio/procuracoes":["Cliente","Poderes","Vale até","Situação"], "escritorio/documentos":["Documento","Etiqueta","Guardar até","Situação"],
    "escritorio/equipes":["Pessoa","Casos","Prazos na semana","Substituto"], "escritorio/atendimento":["Pessoa","Pedido","Situação"],
    "escritorio/autorizacoes":["Cliente","Permitiu","Desde","Ação"], "escritorio/barreira":["Pessoa","Vínculo","Situação"],
    "escritorio/financeiro":["Cliente","Combinado","Vence","Valor","Situação"], "escritorio/custas":["O quê","Caso","Vence","Valor","Comprovante"],
    "escritorio/diligencias":["Pedido","Quem","Prazo","Custo","Comprovante"], "escritorio/acordos":["Caso","Proposta","Autorização","Parcelas"],
    "escritorio/orgaos":["Órgão","Assunto","Casos vistos","Tempo do meio"], "escritorio/teses":["Tese","Aceita","Rejeitada"],
    "escritorio/relatorio":["Caso","Fase","Próximo passo"], "escritorio/contatos":["Pessoa","Etapa","Próximo contato"]
  };
  const scripts = [
    ["Resumo dos autos","Linha do tempo com páginas"],["Réplica","Responde ponto a ponto a contestação"],
    ["Conferir citações","Lei e jurisprudência na fonte"],["Preparar audiência","Perguntas e provas"],
    ["Relatório para o cliente","Linguagem simples"],["Análise de contrato","Cláusulas e riscos"]
  ];
  const known = new Set(["escritorio","config","biblioteca","biblio","tabela","estudio","timbrado","roteiros","roteironovo","regras","aprovacoes","pronta","avisos",
    "contratos","contratos/analise","contratos/versoes","contratos/clausulas","contratos/parecer","contratos/vigencia",
    ...Object.keys(officeNames).map(k=>"escritorio/"+k),...Object.keys(configNames).map(k=>"config/"+k)]);
  const memories = new WeakMap();
  const contexts = new Map();
  let sequence = 0;
  function data(state) {
    if (!memories.has(state)) memories.set(state,{done:{},fields:{},message:"",columns:0});
    return memories.get(state);
  }
  function view(route,state,h,id) {
    if (!known.has(route)) return null;
    const m=data(state), E=h.esc, G=h.go;
    const button=(key,label)=>'<button type="button" class="btn-secondary" data-dz-office-action="'+E(key)+'">'+E(label)+'</button>';
    const nav=(items)=>'<nav aria-label="Seções">'+items.map(([r,n])=>G(r,n)).join(" ")+'</nav>';
    const field=(key,label,value="",type="text")=>'<label class="field">'+E(label)+'<input type="'+type+'" data-dz-office-field="'+E(key)+'" value="'+E(m.fields[key]??value)+'"></label>';
    const select=(key,label,options)=>'<label class="field">'+E(label)+'<select data-dz-office-field="'+E(key)+'">'+options.map(v=>'<option '+((m.fields[key]??options[0])===v?"selected":"")+'>'+E(v)+'</option>').join("")+'</select></label>';
    const box=(t,b)=>h.box(t,b);
    const title=(t,s,a="")=>h.title(t,s,a);
    const notice='<p role="status" aria-live="polite">'+E(m.message)+'</p>';
    const act=(key,label)=>button(route+"|"+key,label);
    const table=(head,rs)=>h.table(head,rs);
    const group=route.startsWith("escritorio/") ? '<details><summary>Rotina do escritório</summary>'+officeGroups.map(([n,ks])=>box(n,nav(ks.split(" ").map(k=>["escritorio/"+k,officeNames[k]])))).join("")+'</details>' :
      route.startsWith("config/") ? '<details><summary>Configurações</summary>'+nav(Object.entries(configNames).map(([k,n])=>["config/"+k,n]))+'</details>' : "";
    let body="", name="", sub="";
    if(route==="escritorio"||route==="config") {
      name=route==="escritorio"?"Rotina do escritório":"Configurações";
      sub="Escolha uma seção.";
      body=route==="escritorio"?officeGroups.map(([n,ks])=>box(n,nav(ks.split(" ").map(k=>["escritorio/"+k,officeNames[k]])))).join(""):
        box("Configurações",nav(Object.entries(configNames).map(([k,n])=>["config/"+k,n])));
    } else if(route==="escritorio/barreira") {
      name="Conflito de interesses"; sub="Confer\u00eancia antes de aceitar o cliente e ler documentos.";
      body=box("Loja Modelo Ltda.","<p>Tem o mesmo s\u00f3cio de uma parte contr\u00e1ria.</p>"+
        (m.done.barreira?"<p role=\"status\">Barreira ligada. Acesso da equipe bloqueado.</p>":act("barreira","Bloquear acesso da equipe do caso")))+
        box("Helena Duarte","<p>Nenhum v\u00ednculo encontrado no exemplo.</p>");
    } else if (rows[route] || route==="biblio") {
      const r=route==="biblio"?"biblioteca":route;
      name=officeNames[r.slice(11)]||configNames[r.slice(7)]||({
        biblioteca:"Biblioteca",regras:"Regras de negociação","contratos/analise":"Análise de contrato",
        "contratos/versoes":"Comparar versões","contratos/clausulas":"Biblioteca de cláusulas","contratos/vigencia":"Vigência, renovação e obrigações"
      })[r];
      sub=({biblioteca:"Arquivos e modelos que servem para vários casos.",regras:"O que o escritório aceita, negocia ou recusa em cada contrato.",
        "contratos/analise":"Contrato de prestação de serviços, 18 páginas.",
        "escritorio/prazos":"O programa sugere, o advogado confirma.",
        "escritorio/publicacoes":"Diário de Justiça Eletrônico e DataJud. Confira sempre no diário oficial.",
        "escritorio/financeiro":"Quem cuida do financeiro não vê os autos nem a estratégia.",
        "escritorio/documentos":"Versão, etiqueta, guarda e descarte.",
        "escritorio/orgaos":"Só números medidos. Não é chance de ganhar.",
        "escritorio/precedentes":"Decisão que não existe na fonte oficial não aparece aqui."
      })[r]||"Dados inventados para conhecer esta tela.";
      if (!name) name=r==="escritorio/precedentes"?"Precedentes e teses":"Rotina do escritório";
      body=table(columns[r],rows[r].map((row,i)=>row.map((v,j)=>{
        if(v.startsWith("@")) return G(v.slice(1),r==="escritorio/agenda"?"Audiência de Lúcia Nunes":"Conferir");
        if(v.startsWith("!")) return m.done[r+":"+i+":"+j] ? E("Conferido") : act(i+":"+j,v.slice(1));
        if(r==="biblioteca"&&j===0) return G("estudio",v);
        return E(v);
      })));
      if(r==="contratos/analise") body+= '<p>O programa explica por que a cláusula pode ser questionada. O advogado decide.</p>'+nav([["contratos/versoes","Comparar versões"],["regras","Ver as regras"],["contratos/clausulas","Cláusulas"],["contratos/parecer","Parecer"],["contratos/vigencia","Vigência"]]);
      if(r==="escritorio/clientes") body+=G("escritorio/consulta","Nova consulta");
      if(r==="escritorio/pericias") body+=G("escritorio/audiencia","Abrir o modo audiência");
      if(r==="escritorio/procuracoes") body+=G("timbrado","Fazer procuração com timbre");
      if(r==="escritorio/financeiro") body=box("Março",'<p>R$ 2.400,00 a receber · R$ 1.350,00 recebidos · R$ 255,00 em custas</p>')+body+act("mensagem","Gerar prestação de contas");
      if(r==="escritorio/tarefas") body+=box("Fluxo: caso novo","Consulta, conflito, contrato, procuração, documentos, leitura dos autos, pedidos, peça, aprovação e dossiê.");
      if(r==="escritorio/relatorio") body+=act("mensagem","Gerar relatório");
    } else if(route==="escritorio/impacto") {
      name="Mudan\u00e7a na lei"; sub="Mudou uma fonte. Confira o que precisa de revis\u00e3o.";
      body=box("Tema de exemplo alterado em 08/03/2027","<p>3 casos usam a tese antiga: Helena Duarte, Pedro Alves e Rita Campos.</p>"+
        (m.done.impactoTarefas?"<p role=\"status\">Tarefas criadas</p>":act("impactoTarefas","Criar tarefas"))+
        (m.done.impactoModelo?"<p role=\"status\">Modelo em revis\u00e3o</p>":act("impactoModelo","Marcar modelo para revis\u00e3o")));
    } else if(route==="escritorio/gestao") {
      name="Gest\u00e3o"; sub="Hist\u00f3rico do escrit\u00f3rio com dados de exemplo.";
      body=box("Hist\u00f3rico de sucesso",table(["Assunto","Casos vistos","Tempo do meio"],[["Produto com defeito","140","7 meses"],["Dano moral","62","5 meses"]]))+
        G("escritorio/orgaos","Dados por tribunal")+G("escritorio/teses","Mem\u00f3ria de teses");
    } else if(route==="escritorio/sustentacao") {
      name="Sustenta\u00e7\u00e3o oral"; sub="Prepare a fala com decis\u00e3o recorrida, cabimento e regimento.";
      body=box("Sess\u00e3o simulada","<p>Roteiro de uma p\u00e1gina, tempo por ponto e perguntas prov\u00e1veis.</p>"+G("sessao/tv14","Abrir sustenta\u00e7\u00e3o oral"));
    } else if(route==="tabela") {
      name="Revisão em tabela"; sub="A mesma pergunta feita a muitos documentos. Cada célula abre a página de origem.";
      body=act("coluna","Nova pergunta")+Array.from({length:m.columns},(_,i)=>field("pergunta"+i,"Pergunta "+(i+1),"O que prova?")).join("")+
      table(["Documento","Data","O que prova","Assinado?","Risco",...Array.from({length:m.columns},(_,i)=>m.fields["pergunta"+i]||"Nova pergunta")],[
        ["Nota fiscal","10/11/2025 · fl. 23","Compra e valor pago","Sim","Baixo"],
        ["Primeiro relatório","02/12/2025 · fl. 38","Conserto sem solução","Sim","Baixo"],
        ["Segundo relatório","14/01/2026 · fl. 41","Troca recomendada","Ilegível","Assinatura a conferir"],
        ["Fatura do cartão","fl. 103","Cobrança após cancelar","Não se aplica","Falta provar pagamento"]
      ].map(row=>[...row.map(E),...Array.from({length:m.columns},()=>E("A conferir"))]));
    } else if(route==="estudio") {
      name="Estúdio"; sub="Word, planilha e apresentação, sem sair do programa.";
      body=[["Réplica de Helena Duarte","Word, versão 3","caso/peca"],["Cálculo da devolução","Planilha","escritorio/calculos"],["Resumo para a cliente","Apresentação, 6 páginas",null]].map(([n,s,r])=>box(n,'<p>'+E(s)+'</p>'+(r?G(r,"Abrir"):act("mensagem","Abrir")))).join("");
    } else if(route==="roteiros"||route==="roteironovo") {
      name=route==="roteiros"?"Roteiros":"Criar roteiro"; sub="Tarefas prontas que a Sofia executa passo a passo.";
      body=route==="roteiros"?G("roteironovo","Criar roteiro")+[...scripts,...(m.custom??[])].map(([n,s],i)=>box(n,'<p>'+E(s)+'</p>'+act("roteiro"+i,"Usar"))).join("") :
        field("nome","Nome do roteiro")+field("passos","Passos")+act("criar","Criar roteiro");
      if(route==="roteiros" && m.selectedScript) body=box("Roteiro selecionado","<p>"+E(m.selectedScript)+"</p>"+G("conversa","Abrir conversa com Sofia"))+body;
    } else if(route==="timbrado") {
      name="Papel timbrado"; sub="Escolha o modelo uma vez. Todo documento do escritório sai com ele.";
      const f=m.fields, doc=f.documento??"Carta";
      const safe=(k,d="")=>E(f[k]??d);
      body=box("Configurar timbre",select("documento","Documento",["Carta","Procura\u00e7\u00e3o","Contrato de honor\u00e1rios","R\u00e9plica"])+select("modelo","Modelo",["Faixa lateral","Cl\u00e1ssico","Cabe\u00e7alho cheio","Discreto","Moldura"])+field("cor","Cor","#5b3410","color")+
        '<label class="field">Logotipo do escrit\u00f3rio<input type="file" accept="image/png,image/jpeg,image/webp" data-dz-office-logo></label>'+
        [["nome","Nome do escrit\u00f3rio","Reis e Lima Advocacia"],["lema","Linha de apoio","Advocacia"],["adv","Quem assina","Marina Reis"],["oab","OAB","OAB/UF 000.000"],["tel","Telefone",""],["mail","E-mail",""],["end","Endere\u00e7o",""]].map(([k,l,v])=>field(k,l,v)).join(""))+
        box("Pr\u00e9via",'<article data-dz-office-paper data-modelo="'+safe("modelo","Faixa lateral")+'" aria-label="Pr\u00e9via do papel timbrado">'+
          (f.logo?'<img data-dz-office-paper-logo src="'+safe("logo")+'" alt="Logotipo do escrit\u00f3rio">':"")+
          '<h2 data-paper-field="nome">'+safe("nome","Reis e Lima Advocacia")+'</h2><p data-paper-field="lema">'+safe("lema","Advocacia")+'</p><hr><h3 data-paper-field="documento">'+E(doc)+'</h3><p>Documento de exemplo \u00b7 Rascunho</p>'+
          '<p><strong data-paper-field="adv">'+safe("adv","Marina Reis")+'</strong><br><span data-paper-field="oab">'+safe("oab","OAB/UF 000.000")+'</span></p>'+
          '<footer>'+["tel","mail","end"].map(k=>'<span data-paper-field="'+k+'">'+safe(k)+'</span>').join(" \u00b7 ")+'</footer></article>'+
          act("timbre-imprimir","Imprimir ou salvar em PDF")+act("timbre-word","Gerar Word")+act("timbre-padrao","Salvar como padr\u00e3o")+act("timbre-importar","Importar meu timbre em Word"));
    } else if(route==="aprovacoes"||route==="pronta") {
      name=route==="aprovacoes"?"Aprovações":"Peça pronta"; sub="Nada sai do programa sem um advogado aprovar.";
      body=route==="aprovacoes"?table(["Peça","Preparada por","Prazo","Citações"],[
        [G("caso/peca","Réplica de Helena Duarte"),"Marina Reis","2 dias","Conferir"],
        [G("escritorio/recursos","Recurso inominado de Pedro Alves"),"Rafael Lima","2 dias","Confirmadas"]]) :
        (state.caseViews?.aprovado === true?
          '<p role="status">Citações conferidas e versão travada. Se alguém mudar o texto, a aprovação cai.</p>'+
          [["Word","Com o timbre do escritório."],["PDF para protocolo","PDF/A, dividido no tamanho do tribunal."],["Dossiê","Peça, documentos e índice em ordem."]].map(([n,d])=>box(n,"<p>"+E(d)+"</p>"+act("mensagem",n==="Dossiê"?"Montar dossiê":"Gerar "+n))).join("")+G("timbrado","Escolher timbre"):
          box("Peça ainda não aprovada","<p>Primeiro resolva as citações e aprove a peça.</p>"+G("caso/peca","Abrir a peça")));
    } else if(route==="contratos"||route==="contratos/parecer") {
      name=route==="contratos"?"Contratos e pareceres":"Parecer"; sub="Pergunta, fatos, premissas e limites.";
      body=route==="contratos"?nav(["analise","versoes","clausulas","parecer","vigencia"].map(k=>["contratos/"+k,({analise:"Análise de contrato",versoes:"Comparar versões",clausulas:"Cláusulas",parecer:"Parecer",vigencia:"Vigência"})[k]])):
        box("PARECER","<p><strong>Pergunta.</strong> A cliente pode encerrar o contrato antes do prazo?</p><p><strong>Premissa a conferir.</strong> O aviso foi enviado por e-mail em 01/03/2027.</p><p><strong>Análise.</strong> O contrato permite a saída com aviso de 30 dias.</p><p><strong>Posição contrária.</strong> O e-mail pode não valer como aviso.</p><p><strong>Limite.</strong> Este texto não examinou os aditivos.</p>"+act("premissa","Confirmar a premissa"));
    } else if(route.startsWith("config/")) {
      const k=route.slice(7);
      name=configNames[k]; sub="Configurações do programa";
      const switchRow=(key,label,desc,initial=false)=>{
        const on=m.done["switch:"+key]??initial;
        return '<div class="office-setting"><strong>'+E(label)+'</strong><p>'+E(desc)+'</p><button type="button" role="switch" aria-checked="'+on+'" aria-label="'+E(label)+'" data-dz-office-action="'+E(route+"|switch:"+key)+'">'+(on?"Ligado":"Desligado")+'</button></div>';
      };
      const message=(label)=>act("mensagem",label);
      const rowsByConfig={
        ia:[["Conta ChatGPT (Codex)","Entre com a sua conta."],["Conta Claude (Claude Code)","Entre com a sua conta."],["Chave de API","A chave fica no cofre do Windows. Não cole chaves na demonstração."],["OpenRouter","Uma chave para várias IAs."],["Modelo no próprio computador","Funciona neste computador."]],
        modelos:[["Automático","Escolhe o modelo mais barato que dá conta de cada tarefa."],["Economia","Avisa quando a tarefa pedir um modelo melhor."],["Máxima qualidade","Usa o melhor modelo disponível."]],
        contas:[["Marina Reis","Este computador · Em uso"],["Rafael Lima","Notebook"],["Trocar de pessoa","Fecha os casos abertos antes de trocar."]],
        sigilo:[["Criança e adolescente","Nome protegido · Sempre ligada"],["Vítima protegida","Endereço, contato e rotina ocultos · Sempre ligada"],["Segredo de justiça","Não aparece em busca, contagem nem aviso · Sempre ligada"],["Dados de saúde","Marcadores antes da IA · Sempre ligada"]],
        roubo:[["Arquivos cifrados","Protegidos por senha ou chave de recuperação."],["Trocar as chaves de IA","Lista de cancelamento por empresa."]],
        escritorios:[["Escritório Parceiro Exemplo","Pediu acesso a 1 caso. Confira o conflito antes de autorizar."]],
        servidor:[["Só neste computador","Padrão para trabalhar sem servidor."],["Servidor do escritório","Cada pessoa entra com a própria conta e vê só os casos liberados."]],
        livre:[["Gratuito","Sem mensalidade e sem venda."],["Ativado uma vez","Não vence e não consulta nenhum servidor."],["Sem internet","Leitura e edição continuam disponíveis."]],
        word:[["Página de origem","O trecho veio da folha 41."],["CDC, art. 18","Texto de exemplo conferido."],["Versão","Mudou fora do programa · Sem aprovação."]],
        ferramentas:[["Ditado por voz","Fale e a Sofia escreve."],["Ferramentas de PDF","Juntar, dividir, girar e reduzir."],["Doutrina","Busca em obras com autorização."],["Extensão para tribunais","Leva os dados para o site do tribunal."],["Acompanhar tribunal com senha","Só com autorização do advogado."],["Assistentes do escritório","Crie um assistente com as suas instruções."]],
        conectados:[["PC da recepção","3 casos liberados"],["Notebook de Rafael Lima","Escritório inteiro"]],
        perfil:[["Senha","Trocada em 01/03/2027"],["Segundo fator","Aplicativo no celular · Ligado"]],
        copia:[["Última cópia boa","Hoje, às 14:05"],["Disco externo","Fora deste computador · Ligado"]],
        atualizacao:[["Versão nova pronta","Assinatura conferida. Fazemos uma cópia antes."],["Base jurídica","Conferida em 10/03/2027 · Em dia"]],
        dados:[["Exportar todos os casos","Em arquivos comuns, com senha."],["Eliminar um caso","Mostra o que vai sumir e pede confirmação."]],
        sobre:[["DZ23 Jurídico.IA","Versão 1.0.0, exemplo. Gratuito."],["Conferir o instalador","Confira a assinatura do arquivo instalado."],["Licença do DZ23","A definir pelo dono do projeto."],["Créditos","Construído sobre o Mike, de Open Legal Products, com licença MIT."]]
      };
      if(k==="integracoes") {
        body="<p>Tudo começa desligado. Você liga só o que usa.</p>"+[
          ["drive","Google Drive","Traz só os arquivos que você escolher."],["dje","Diário de Justiça Eletrônico e DataJud","Publicações e andamentos."],
          ["gag","Agenda e contatos do Google","Prazos e audiências."],["ms","Microsoft","Agenda, contatos e OneDrive."],
          ["mail","E-mail do escritório","Escritório completo."],["zap","WhatsApp do escritório","Escritório completo."],["ass","Assinatura eletrônica","Escritório completo."]
        ].map(([a,b,c])=>box(b,switchRow(a,b,c))).join("");
      } else if(k==="modelos") {
        body=box("Escolha automática",[["Automático","Escolhe o modelo mais barato que dá conta de cada tarefa."],["Economia","Avisa quando a tarefa pedir um modelo melhor."],["Máxima qualidade","Usa o melhor modelo disponível."]].map(([n,d])=>"<p><strong>"+E(n)+"</strong> · "+E(d)+" "+(n===(m.fields.modelo??"Automático")?"Em uso":act("modelo:"+n,"Usar"))+"</p>").join(""))+
          box("Este mês","<p>Gasto com chave de API · R$ 18,40 de R$ 100,00</p><p>Conta ChatGPT e Claude · Uso pela assinatura</p>")+G("config/custo","Custo de um processo");
      } else if(k==="pessoas") {
        body=table(["Pessoa","Papel","Segundo fator"],[["Marina Reis","Advogada e administradora","Ligado"],["Rafael Lima","Advogado","Ligado"],["Bia Torres","Financeiro, sem acesso aos autos","Ligado"]]);
      } else if(k==="auditoria") {
        body=table(["Quando","Quem","O que fez","Onde"],[["10/03, 15:12","Marina Reis","Exportou uma peça","Rita Campos"],["10/03, 14:20","Rafael Lima","Entrou no debate","Pedro Alves"],["10/03, 09:01","Programa","Fez a cópia de segurança","Este computador"]]);
      } else if(k==="custo") {
        body=box("Quanto custa analisar um processo",field("paginas","Páginas do processo","412","number")+field("modo","Modo","Automático")+act("custo","Calcular estimativa")+
          "<p>"+E(m.fields.estimativa??"Valores de exemplo. O programa para quando chega ao seu limite.")+"</p>");
      } else if(k==="ajuda") {
        const topics=[["Como abro um caso?","Clique em Casos e depois em Novo caso.","novo"],["Como ligo a minha IA?","Escolha uma conta ou chave.","config/ia"],["Como confirmo um prazo?","Confira a conta e clique em Confirmar.","escritorio/prazos"],["Como uso o meu timbre?","Escolha modelo, cor e logotipo.","timbrado"],["Como recupero uma cópia?","Escolha a data e confira antes de trocar.","config/copia"]];
        body=box("O que você precisa?",field("ajuda","Buscar na ajuda", "" ,"search")+topics.map(([a,b,c])=>'<p>'+E(a)+' · '+E(b)+' '+G(c,"Abrir")+'</p>').join(""));
      } else {
        const items=rowsByConfig[k]??[];
        body=box(name,items.map(([a,b],i)=>'<div class="office-setting"><strong>'+E(a)+'</strong><p>'+E(b)+'</p>'+
          (k==="ia"&&i<2?switchRow(k+i,"Conta "+a,"Entrada simulada.") :
           k==="sigilo"||k==="livre"||k==="sobre"&&i!==1?"":message(({copia:["Copiar agora","Restaurar"],atualizacao:["Atualizar às 20h"],dados:["Exportar","Escolher caso"],contas:["Em uso","Encerrar sessão","Trocar"]})[k]?.[i]??"Conferir"))+'</div>').join(""));
        if(k==="modelos") body+=box("Este mês","<p>Gasto com chave de API · R$ 18,40 de R$ 100,00</p><p>Conta ChatGPT e Claude · Uso pela assinatura</p>");
        if(k==="perfil") body+=switchRow("hello","Windows Hello","Rosto ou digital")+switchRow("tema","Tema escuro","Aparência do programa");
        if(k==="roubo") body+=switchRow("bloqueio","Bloqueio automático","Depois de 10 minutos parado",true)+G("config/copia","Ver cópias");
        if(k==="servidor") body+=field("servidor","Endereço do servidor")+act("servidor","Salvar e conectar")+act("local","Usar só neste computador");
        if(k==="escritorios") body=box("Solicita\u00e7\u00f5es de acesso",
          [["parceiro","Escrit\u00f3rio Parceiro Exemplo","Sem v\u00ednculo conflitante no exemplo"],["conflito","Escrit\u00f3rio Loja Modelo","Mesmo s\u00f3cio de uma parte contr\u00e1ria"]].map(([id,n,desc])=>{
            const checked=m.done["checado:"+id], autorizado=m.done["autorizado:"+id];
            return '<div class="office-setting"><strong>'+E(n)+'</strong><p>'+E(desc)+'</p>'+
              (!checked?act("checar:"+id,"Checar conflito"):id==="conflito"?'<p role="status">Conflito encontrado. Acesso bloqueado.</p>':
                autorizado?'<p role="status">Acesso de exemplo autorizado.</p>':act("autorizar:"+id,"Autorizar 1 caso"))+'</div>';
          }).join(""));
        if(k==="copia") body+=switchRow("auto","A cada 4 horas","Enquanto o programa está aberto",true);
        if(k==="conectados") body+=message("Conectar outro programa");
      }
    } else if(route==="avisos") {
      name="Quando algo dá errado"; sub="O programa explica o problema e o próximo passo.";
      body=[["Sem internet","Você continua lendo, escrevendo e aprovando.","Trabalhar sem internet"],
        ["A IA está fora do ar","Nada foi cobrado.","@config/ia"],["Limite de gasto atingido","O que já foi feito está guardado.","@config/modelos"],
        ["Arquivo não abre","A página 32 de 1.236 está danificada. As outras foram lidas.","Enviar de novo"],
        ["Sem permissão","Este caso está em segredo. Peça acesso ao responsável.","Pedir acesso"],
        ["Lista vazia","Você ainda não tem casos.","@novo"]].map(([n,s,a])=>box(n,"<p>"+E(s)+"</p>"+(a.startsWith("@")?G(a.slice(1),({ "@config/ia":"Escolher outra IA","@config/modelos":"Rever o limite","@novo":"Abrir caso novo"})[a]):act(a,a)))).join("");
    } else {
      const k=route.startsWith("config/")?route.slice(7):route.slice(11);
      name=configNames[k]||officeNames[k]||"Configurações";
      sub=route.startsWith("config/")?"Configurações do programa":"Rotina do escritório";
      const details={
        "escritorio/precedentes":["Precedentes e teses","Decisão que não existe na fonte oficial não aparece aqui.","Tema de exemplo 1 · Súmula de exemplo 2: há entendimento mais novo."],
        "escritorio/consulta":["O que aconteceu","Comprei uma geladeira que não gela. Já consertaram duas vezes.","Perguntas que faltam: Tem a nota fiscal? Reclamou por escrito? Alguém mais presenciou?"],
        "escritorio/audiencia":["Audiência de Lúcia Nunes","24/03/2027, às 10h. Funciona sem internet.","Quem montou o móvel? Mostre a ordem de serviço. Houve segunda visita? A loja nega na contestação."],
        "escritorio/calculos":["Memória de cálculo","A conta usa regra fixa, não IA.","Valor pago: R$ 3.489,00. Correção e juros dependem do índice e período."],
        "escritorio/recursos":["Recurso de Pedro Alves","Recurso inominado contra a sentença do juizado.","Prazo de 10 dias. Preparo: até 48 horas depois de recorrer."],
        "escritorio/execucao":["Cumprimento de sentença","Devolver R$ 3.489,00, com correção.","Prazo para pagar após intimação. Garantia: não houve."],
        "escritorio/encerramento":["Encerrar um caso","Só fecha quando os cinco itens estiverem prontos.","Resultado registrado · Prestação de contas enviada · Documentos devolvidos · Poderes encerrados · Prazo de guarda definido"],
        "config/ia":["Contas de IA","Use a conta que você já paga. O DZ23 não cobra pelo uso.","ChatGPT (Codex) · Claude (Claude Code) · Chave de API · Modelo no próprio computador"],
        "config/modelos":["Escolha automática","O programa escolhe o modelo conforme a tarefa.","Economia · Automático · Máxima qualidade · Limite mensal"],
        "config/sigilo":["Travas de sigilo","Proteções sempre ligadas.","Criança e adolescente · Vítima protegida · Segredo de justiça · Dados de saúde"],
        "config/servidor":["Servidor do escritório","Opção para escritórios grandes.","Só neste computador é o padrão. A conexão exige HTTPS e cópia antes de mover casos."],
        "config/copia":["Cópia e restauração","Escolha uma cópia e confira antes de restaurar.","Última cópia de exemplo: 10/03/2027"],
        "config/pessoas":["Pessoas e papéis","Acesso por pessoa e papel.","Marina Reis · Administradora; Rafael Lima · Advogado"],
        "config/auditoria":["Registro de tudo","Ações registradas no próprio computador.","10/03/2027 · Marina Reis · Revisão de peça"],
        "config/dados":["Exportar e eliminar dados","A exclusão exige confirmação e respeito à guarda obrigatória.","Exportar dados do escritório · Conferir retenção"],
        "config/atualizacao":["Atualização do programa","Confira a versão antes de atualizar.","Nenhuma consulta à internet nesta demonstração."],
        "config/sobre":["Sobre o programa","DZ23 Jurídico.IA","Versão de demonstração · Licenças e créditos"]
      };
      const d=details[route]||[name,"Dados inventados para demonstração.","Confira as opções antes de continuar."];
      body=box(d[0],"<p>"+E(d[1])+"</p><p>"+E(d[2])+"</p>"+
        (route==="escritorio/consulta"?field("consulta","O que aconteceu",d[1])+G("novo","Transformar em caso") :
        route==="escritorio/recursos"||route==="escritorio/execucao"?G("escritorio/calculos","Calcular"):
        route==="config/servidor"?field("servidor","Endereço HTTPS","")+act("servidor","Salvar e conectar") :
        route==="escritorio/calculos"?field("valor","Valor","3489")+field("data","Data do pagamento","2025-11-10","date")+field("indice","Índice","IPCA")+act("mensagem","Conferir cálculo"):
        route==="escritorio/encerramento"?["Resultado registrado","Prestação de contas enviada","Documentos devolvidos","Poderes encerrados","Prazo de guarda definido"].map((x,i)=>act("item"+i,(m.done[route+"|item"+i]?"✓ ":"Marcar ")+x)).join("")+
          (["Resultado registrado","Prestação de contas enviada","Documentos devolvidos","Poderes encerrados","Prazo de guarda definido"].every((_,i)=>m.done[route+"|item"+i])?
            '<p role="status">Tudo pronto. O caso pode ser encerrado.</p>':
            '<p>'+Array.from({length:5},(_,i)=>m.done[route+"|item"+i]?1:0).reduce((a,b)=>a+b,0)+' de 5 prontos.</p>') :
        act("mensagem","Ver opções")));
      if(route==="config/servidor") body=box("Só neste computador",act("local","Usar assim"))+body;
    }
    return '<section data-dz-office-context="'+id+'" data-dz-office-view="'+E(route)+'">'+title(name,sub)+group+body+notice+'</section>';
  }
  function updatePaper(view,el) {
    const paper=view.querySelector("[data-dz-office-paper]");
    if(!paper) return;
    if(el.dataset.dzOfficeField==="cor" && /^#[0-9a-f]{6}$/i.test(el.value)) {
      paper.style.borderColor=el.value;
      const heading=paper.querySelector("h2");
      if(heading) heading.style.color=el.value;
    }
    if(el.dataset.dzOfficeField==="modelo") {
      paper.dataset.modelo=el.value;
      const layouts={
        "Faixa lateral":["8px solid","0","0"],
        "Clássico":["0","0","2px solid"],
        "Cabeçalho cheio":["0","12px solid","0"],
        "Discreto":["0","0","1px solid"],
        "Moldura":["2px solid","2px solid","2px solid"]
      };
      const [left,top,bottom]=layouts[el.value]??layouts["Faixa lateral"];
      paper.style.borderLeft=left; paper.style.borderTop=top; paper.style.borderBottom=bottom;
      paper.style.borderRight=el.value==="Moldura"?"2px solid":"0";
      paper.style.borderColor=view.querySelector('[data-dz-office-field="cor"]')?.value||"#5b3410";
    }
  }
  function install() {
    if (!root.document || root.document.__dzOfficeBound) return;
    root.document.__dzOfficeBound=true;
    root.document.addEventListener("input",event=>{
      const el=event.target, view=el.closest?.("[data-dz-office-view]");
      if(!view || !el.dataset.dzOfficeField) return;
      const ctx=contexts.get(view.dataset.dzOfficeContext);
      if(!ctx) return;
      data(ctx.state).fields[el.dataset.dzOfficeField]=el.value;
      for(const item of view.querySelectorAll("[data-paper-field]"))
        if(item.dataset.paperField===el.dataset.dzOfficeField) item.textContent=el.value;
      updatePaper(view,el);
    });
    root.document.addEventListener("change",event=>{
      const el=event.target, view=el.closest?.("[data-dz-office-view]");
      const ctx=contexts.get(view?.dataset.dzOfficeContext);
      if(ctx && el.matches?.("[data-dz-office-logo]")) {
        const file=el.files?.[0];
        if(!file) return;
        const m=data(ctx.state);
        if(!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size>2000000) {
          m.message="Escolha PNG, JPEG ou WebP de at\u00e9 2 MB."; return;
        }
        const reader=new root.FileReader();
        reader.onload=()=>{
          if(typeof reader.result!=="string" || !/^data:image\/(png|jpeg|webp);base64,/.test(reader.result)) return;
          m.fields.logo=reader.result;
          const paper=view.querySelector("[data-dz-office-paper]");
          if(!paper) return;
          let img=paper.querySelector("[data-dz-office-paper-logo]");
          if(!img) { img=root.document.createElement("img"); img.dataset.dzOfficePaperLogo=""; img.alt="Logotipo do escrit\u00f3rio"; paper.prepend(img); }
          img.src=reader.result;
        };
        reader.readAsDataURL(file);
        return;
      }
      if(ctx && el.dataset.dzOfficeField) {
        data(ctx.state).fields[el.dataset.dzOfficeField]=el.value;
        updatePaper(view,el);
      }
    });
    root.document.addEventListener("click",event=>{
      const el=event.target.closest?.("[data-dz-office-action]"), view=el?.closest("[data-dz-office-view]");
      const ctx=contexts.get(view?.dataset.dzOfficeContext);
      if(!ctx) return;
      event.preventDefault();
      event.stopPropagation();
      const [r,key]=el.dataset.dzOfficeAction.split("|"), m=data(ctx.state);
      if(key==="local") {
        ctx.state.mode="local";
        view.dispatchEvent(new root.CustomEvent("dz-office:local",{bubbles:true}));
        return;
      }
      if(key==="timbre-imprimir") {
        root.print?.(); return;
      }
      if(key.startsWith("timbre-")) {
        m.message=({
          "timbre-word":"No programa, sai um arquivo Word que você pode editar.",
          "timbre-padrao":"No programa, este timbre passa a valer para todo o escritório.",
          "timbre-importar":"No programa, você também pode usar o timbre que o escritório já tem."
        })[key]||"Ação ilustrativa.";
      } else if(key.startsWith("switch:")) {
        const k=key.slice(7);
        m.done["switch:"+k]=!(m.done["switch:"+k]??["auto","bloqueio"].includes(k));
        m.message="Opção alterada apenas nesta demonstração.";
      } else if(key.startsWith("modelo:")) {
        m.fields.modelo=key.slice(7); m.message="Modo escolhido apenas nesta demonstração.";
      } else if(key==="custo") {
        const pages=Math.min(20000,Math.max(1,Number(m.fields.paginas??412)||1));
        m.fields.estimativa=(pages*0.009).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})+" para "+pages+" páginas, em valores inventados.";
      } else if(key==="barreira" && r==="escritorio/barreira") {
        m.done.barreira=true; m.message="Barreira de exemplo ligada.";
      } else if(key.startsWith("checar:")) {
        const id=key.slice(7);
        if(["parceiro","conflito"].includes(id)) {
          m.done["checado:"+id]=true;
          m.message=id==="conflito"?"Conflito encontrado. Acesso bloqueado.":"Confer\u00eancia do exemplo conclu\u00edda.";
        }
      } else if(key.startsWith("autorizar:")) {
        const id=key.slice(10);
        if(id==="parceiro" && m.done["checado:"+id]) {
          m.done["autorizado:"+id]=true; m.message="Acesso de exemplo autorizado.";
        } else m.message="Autoriza\u00e7\u00e3o bloqueada.";
      } else if(key==="coluna") m.columns++;
      else if(key==="servidor") {
        try { const u=new URL(m.fields.servidor||""); if(u.protocol!=="https:"||u.username||u.password) throw Error(); m.message="Endereço válido. Conexão apenas simulada."; }
        catch { m.message="Informe um endereço HTTPS sem usuário ou senha."; }
      } else if(key==="criar") {
        if(m.fields.nome&&m.fields.passos) {
          (m.custom??=[]).push([m.fields.nome,m.fields.passos]);
          m.message="Roteiro de exemplo criado nesta sessão.";
        } else m.message="Preencha o nome e os passos.";
      }
      else if(key?.startsWith("roteiro")) {
        const index=Number(key.slice(7));
        m.selectedScript=[...scripts,...(m.custom??[])][index]?.[0]||"";
        m.message="Roteiro selecionado para esta demonstração.";
      } else if(key==="mensagem") m.message="Ação ilustrativa. Nenhum dado foi enviado ou gravado.";
      else { m.done[r+":"+key]=true; m.done[r+"|"+key]=true; m.message="Conferência registrada apenas nesta demonstração."; }
      const template=root.document.createElement("template");
      template.innerHTML=viewHTML(ctx.route,ctx.state,ctx.h,view.dataset.dzOfficeContext);
      const next=template.content.firstElementChild;
      if(next) {
        const action=el.dataset.dzOfficeAction;
        view.replaceWith(next);
        const target=Array.from(next.querySelectorAll("[data-dz-office-action]")).find(b=>b.dataset.dzOfficeAction===action);
        if(target) target.focus();
        else { const heading=next.querySelector("h1"); if(heading) { heading.tabIndex=-1; heading.focus(); } }
      }
    }, true);
  }
  function viewHTML(route,state,h,id) { return view(route,state,h,id); }
  // O renderizador pode chamar bind após inserir o HTML para habilitar ações locais.
  function render(route,state,helpers) {
    if(!known.has(route)) return null;
    install();
    // Um identificador por renderização permite uso sem alterar o renderizador comum.
    const id=String(++sequence);
    contexts.set(id,{route,state,h:helpers});
    // Limita referências antigas de telas que já foram desmontadas.
    if(contexts.size>100) contexts.delete(contexts.keys().next().value);
    return viewHTML(route,state,helpers,id);
  }
  render.bind=function(container,state,helpers) {
    install();
    const el=container.querySelector("[data-dz-office-view]");
    if(el) {
      for(const field of el.querySelectorAll('[data-dz-office-field="modelo"],[data-dz-office-field="cor"]')) updatePaper(el,field);
    }
    if(el && !contexts.has(el.dataset.dzOfficeContext)) contexts.set(el.dataset.dzOfficeContext,{route:el.dataset.dzOfficeView,state,h:helpers});
  };
  render.routes=Array.from(known);
  root.DZOfficeViews=render;
})(typeof window!=="undefined"?window:globalThis);
