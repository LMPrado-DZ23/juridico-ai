"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Bot,
    CheckCircle2,
    ChevronRight,
    CircleHelp,
    FilePlus2,
    FileText,
    FolderOpen,
    Grid2X2,
    Gavel,
    ListChecks,
    Moon,
    Search,
    Settings2,
    ShieldCheck,
    Sun,
    X,
} from "lucide-react";
import Image from "next/image";
import { createProject, getProjectDirectoryLevel, listProjects, uploadProjectDocuments } from "@/app/lib/mikeApi";

type LocalCase = { id: string; name: string };

type Screen = "inicio" | "conversa" | "casos" | "novo" | "biblioteca" | "tabela" | "estudio" | "roteiros" | "aprovacoes" | "pronta" | "escritorio" | "ia" | "config" | "caso";
type CatalogScreenId = "conversa" | "biblioteca" | "tabela" | "estudio" | "roteiros" | "aprovacoes" | "pronta" | "escritorio";
type CaseStage = "documentos" | "sofia" | "inventario" | "provas" | "angulos" | "quadro" | "debate" | "pedidos" | "peca" | "tabela" | "tribunal" | "memoria" | "aprovacoes" | "pronta";

const workNavigation: Array<{ id: Screen; label: string; icon: typeof Bot }> = [
    { id: "inicio", label: "Sofia", icon: Bot },
    { id: "conversa", label: "Conversa", icon: Bot },
    { id: "casos", label: "Casos", icon: FolderOpen },
    { id: "novo", label: "Novo caso", icon: FilePlus2 },
    { id: "biblioteca", label: "Biblioteca", icon: FolderOpen },
    { id: "tabela", label: "Tabela", icon: ListChecks },
    { id: "estudio", label: "Estúdio", icon: FileText },
    { id: "roteiros", label: "Roteiros", icon: ListChecks },
    { id: "aprovacoes", label: "Aprovações", icon: ShieldCheck },
    { id: "pronta", label: "Peça pronta", icon: CheckCircle2 },
    { id: "escritorio", label: "Escritório", icon: Grid2X2 },
];

const programNavigation: Array<{ id: Screen; label: string; icon: typeof Bot }> = [
    { id: "ia", label: "Conectar minha IA", icon: Grid2X2 },
    { id: "config", label: "Configurações", icon: Settings2 },
];

const navigation = [...workNavigation, ...programNavigation];

const help: Record<Screen, { title: string; body: string }> = {
    inicio: { title: "Sofia", body: "Use esta tela para orientar o próximo passo do trabalho. A Sofia organiza informações; a decisão continua com você." },
    conversa: { title: "Conversa", body: "Organize uma conversa de trabalho com a Sofia. Respostas jurídicas dependem de fontes e revisão humana." },
    casos: { title: "Casos", body: "Aqui ficam os casos criados neste computador. Nenhum caso é enviado ou inventado por esta tela." },
    novo: { title: "Novo caso", body: "Crie um caso e depois anexe os autos. O programa só salva quando você confirmar." },
    biblioteca: { title: "Biblioteca", body: "Consulte documentos e modelos autorizados. Conteúdo jurídico só aparece quando vier de uma fonte disponível." },
    tabela: { title: "Tabela", body: "Compare informações estruturadas com rastreabilidade. A tabela permanece vazia até receber dados autorizados." },
    estudio: { title: "Estúdio", body: "Prepare documentos e elementos visuais com revisão humana. A exportação só será liberada após validação." },
    roteiros: { title: "Roteiros", body: "Use roteiros para organizar tarefas repetíveis. Nenhuma ação sensível é executada automaticamente." },
    aprovacoes: { title: "Aprovações", body: "Reúna itens que exigem decisão humana. A aprovação não pode ser simulada pelo programa." },
    pronta: { title: "Peça pronta", body: "Visualize apenas documentos aprovados e auditados. Não existe peça pronta sem revisão do advogado." },
    escritorio: { title: "Escritório", body: "Administre prazos, agenda, publicações e clientes quando os módulos estiverem homologados." },
    ia: { title: "Conectar minha IA", body: "Escolha uma conexão oficial. O programa nunca pede a senha da sua conta nem mostra uma chave guardada." },
    config: { title: "Configurações", body: "Ajuste o programa, a segurança e as conexões do escritório. A tela não altera permissões sozinha." },
    caso: { title: "Caso", body: "Acompanhe documentos, evidências, debate, pedidos e aprovação. A peça só fica pronta depois das conferências exigidas." },
};

export function DZ23ProgramShell() {
    const [screen, setScreen] = useState<Screen>("inicio");
    const [dark, setDark] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [message, setMessage] = useState("");
    const [caseCreated, setCaseCreated] = useState(false);
    const [caseId, setCaseId] = useState<string | null>(null);
    const [caseStage, setCaseStage] = useState<CaseStage>("documentos");
    const [cases, setCases] = useState<LocalCase[]>([]);
    const [casesLoading, setCasesLoading] = useState(true);
    const [casesError, setCasesError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        listProjects()
            .then((projects) => {
                if (!active) return;
                setCases(projects.map((project) => ({ id: project.id, name: project.name })));
                setCaseCreated(projects.length > 0);
            })
            .catch(() => {
                if (active) setCasesError("Não foi possível carregar os casos deste computador.");
            })
            .finally(() => {
                if (active) setCasesLoading(false);
            });
        return () => { active = false; };
    }, []);

    const filteredNavigation = useMemo(
        () => navigation.filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
        [query],
    );

    const go = (next: Screen) => {
        setScreen(next);
        setSearchOpen(false);
        setMessage("");
    };

    const createCase = async (name: string, area: string) => {
        const project = await createProject(name, undefined, area);
        setCaseId(project.id);
        setCaseCreated(true);
        setCases((current) => [...current.filter((item) => item.id !== project.id), { id: project.id, name: project.name }]);
        setCaseStage("documentos");
        go("caso");
    };

    return (
        <div className={dark ? "dz23-shell dz23-shell-dark" : "dz23-shell"}>
            <aside className="dz23-sidebar" aria-label="Menu principal">
                <div className="dz23-brand">
                    <Image src="/dz23-logo.png" alt="DZ23 Jurídico.IA" width={180} height={48} priority />
                </div>
                <p className="dz23-nav-label">TRABALHO</p>
                <nav className="dz23-nav">
                    {workNavigation.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" className={screen === id ? "active" : ""} onClick={() => go(id)}>
                            <Icon aria-hidden="true" size={17} /> <span>{label}</span>
                        </button>
                    ))}
                </nav>
                <p className="dz23-nav-label">CONEXÕES E PROGRAMA</p>
                <nav className="dz23-nav">
                    {programNavigation.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" className={screen === id ? "active" : ""} onClick={() => go(id)}>
                            <Icon aria-hidden="true" size={17} /> <span>{label}</span>
                        </button>
                    ))}
                </nav>
                <div className="dz23-sidebar-footer">
                    <span className="dz23-status-dot" aria-hidden="true" /> Só neste computador
                    <small>Servidor do escritório é opcional</small>
                </div>
            </aside>

            <main className="dz23-main">
                <header className="dz23-header">
                    <div>
                        <p className="dz23-kicker">DZ23 JURÍDICO.IA</p>
                        <h1>{help[screen].title}</h1>
                    </div>
                    <div className="dz23-header-actions">
                        <button type="button" className="dz23-icon-button" onClick={() => setSearchOpen(true)} aria-label="Buscar" title="Buscar (Ctrl K)"><Search size={18} /></button>
                        <button type="button" className="dz23-icon-button" onClick={() => setHelpOpen(true)} aria-label="Como usar esta tela" title="Como usar esta tela"><CircleHelp size={18} /></button>
                        <button type="button" className="dz23-icon-button" onClick={() => setDark((value) => !value)} aria-label={dark ? "Usar tema claro" : "Usar tema escuro"} title="Trocar tema">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
                    </div>
                </header>

                <section className="dz23-content" aria-live="polite">
                    {screen === "inicio" && <HomeScreen onNavigate={go} message={message} setMessage={setMessage} caseCreated={caseCreated} />}
                    {screen === "conversa" && <CatalogScreen screen={screen} />}
                    {screen === "casos" && <CasesScreen onNavigate={go} cases={cases} loading={casesLoading} error={casesError} onOpen={(id) => { setCaseId(id); setCaseCreated(true); setCaseStage("documentos"); go("caso"); }} />}
                    {screen === "novo" && <NewCaseScreen onNavigate={go} onCreate={createCase} />}
                    {(["biblioteca", "tabela", "estudio", "roteiros", "aprovacoes", "pronta", "escritorio"] as CatalogScreenId[]).includes(screen as CatalogScreenId) && <CatalogScreen screen={screen as CatalogScreenId} />}
                    {screen === "caso" && <CaseFlow stage={caseStage} onStageChange={setCaseStage} hasCase={caseCreated} caseId={caseId} />}
                    {screen === "ia" && <ConnectAiScreen />}
                    {screen === "config" && <ConfigScreen onNavigate={go} />}
                </section>
                <footer className="dz23-footer">DZ23 Jurídico.IA · Este programa está em implantação · A decisão é do advogado</footer>
            </main>

            {helpOpen && <Modal title={help[screen].title} onClose={() => setHelpOpen(false)}><p>{help[screen].body}</p><p className="dz23-muted">Se algo não estiver disponível, o programa informa “Em planejamento”.</p></Modal>}
            {searchOpen && <Modal title="Buscar" onClose={() => setSearchOpen(false)}><label className="dz23-field"><span>O que você procura?</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Digite uma tela ou ação" /></label><div className="dz23-search-results">{filteredNavigation.map((item) => <button type="button" key={item.id} onClick={() => go(item.id)}>{item.label}<ChevronRight size={16} /></button>)}{filteredNavigation.length === 0 && <p className="dz23-muted">Nenhuma tela encontrada.</p>}</div></Modal>}
        </div>
    );
}

function HomeScreen({ onNavigate, message, setMessage, caseCreated }: { onNavigate: (screen: Screen) => void; message: string; setMessage: (value: string) => void; caseCreated: boolean }) {
    return <div className="dz23-home-grid">
        <div className="dz23-panel dz23-welcome">
            <p className="dz23-kicker">PRIMEIRO USO</p>
            <h2>Olá. Vamos preparar seu espaço de trabalho.</h2>
            <p>O DZ23 funciona neste computador por padrão. Você poderá conectar um servidor do escritório depois, em Configurações.</p>
            <div className="dz23-actions"><button type="button" className="dz23-primary" onClick={() => onNavigate("novo")}>Abrir caso novo</button><button type="button" className="dz23-secondary" onClick={() => onNavigate("ia")}>Conectar minha IA</button></div>
        </div>
        <div className="dz23-panel dz23-sofia-card"><div className="dz23-card-heading"><div className="dz23-icon-tile"><Bot size={21} /></div><div><p className="dz23-kicker">SOFIA IA</p><h2>Como posso ajudar?</h2></div></div><p>Organize autos, evidências e próximos passos. Nenhuma ação sensível é executada sem sua confirmação.</p><label className="dz23-field"><span className="sr-only">Mensagem para a Sofia</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Escreva uma mensagem para a Sofia" rows={3} /></label><div className="dz23-actions"><button type="button" className="dz23-primary" onClick={() => setMessage(message.trim() ? "Mensagem recebida. A Sofia aguardará a conexão autorizada para responder." : "Escreva uma mensagem antes de enviar.")}>Enviar</button><button type="button" className="dz23-secondary" onClick={() => onNavigate("casos")}>Ver casos</button></div></div>
        <div className="dz23-panel dz23-empty-panel"><FolderOpen size={22} /><div><h2>Seus casos</h2><p>{caseCreated ? "Há um caso criado neste computador." : "Nenhum caso foi criado neste computador."}</p></div><button type="button" className="dz23-link-button" onClick={() => onNavigate("casos")}>Abrir casos <ChevronRight size={16} /></button></div>
        <div className="dz23-governance"><ShieldCheck size={20} /><div><strong>Controle explícito</strong><p>Dados e permissões seguem a identidade autenticada. A demonstração não entra no programa real.</p></div></div>
    </div>;
}

const catalogContent: Record<CatalogScreenId, { kicker: string; description: string; blocks: string[] }> = {
    conversa: { kicker: "SOFIA IA", description: "Organize a próxima tarefa com contexto separado por caso e revisão humana.", blocks: ["Contexto do caso", "Pergunta para a Sofia", "Fontes que precisam ser conferidas"] },
    biblioteca: { kicker: "TRABALHO", description: "Documentos e modelos autorizados ficam organizados para consulta.", blocks: ["Documentos do caso", "Modelos do escritório", "Busca com origem"] },
    tabela: { kicker: "TRABALHO", description: "Estruture comparações sem perder a origem de cada informação.", blocks: ["Colunas do caso", "Linhas para revisão", "Exportação auditada"] },
    estudio: { kicker: "PRODUÇÃO", description: "Prepare uma peça e seus elementos visuais com controle de versão.", blocks: ["Editor do documento", "Elementos visuais", "Versões e comentários"] },
    roteiros: { kicker: "PRODUÇÃO", description: "Roteiros ajudam a repetir tarefas sem executar ações sensíveis sozinhos.", blocks: ["Roteiros salvos", "Etapas do trabalho", "Revisão antes de executar"] },
    aprovacoes: { kicker: "GOVERNANÇA", description: "Toda decisão final continua nas mãos do advogado responsável.", blocks: ["Itens pendentes", "Citações para conferir", "Histórico da aprovação"] },
    pronta: { kicker: "ENTREGA", description: "Só aparecem documentos que passaram pela aprovação humana.", blocks: ["Peças aprovadas", "Exportação DOCX/PDF", "Trilha de auditoria"] },
    escritorio: { kicker: "ESCRITÓRIO", description: "Módulos de escritório serão habilitados por etapa, sem prometer dados inexistentes.", blocks: ["Prazos e agenda", "Clientes e publicações", "Financeiro básico"] },
};

const officeSections = [
    ["prazos", "Prazos", ["Prazos confirmados", "Sugestões para revisar", "Calendário do caso"]],
    ["agenda", "Agenda", ["Compromissos", "Audiências", "Disponibilidade do escritório"]],
    ["publicacoes", "Publicações", ["Publicações recebidas", "Itens para conferir", "Origem da publicação"]],
    ["clientes", "Clientes", ["Pessoas atendidas", "Portal do cliente", "Permissões de acesso"]],
    ["consulta", "Consulta", ["Pesquisa processual", "Fontes oficiais", "Resultado para revisar"]],
    ["precedentes", "Precedentes", ["Precedentes salvos", "Citações", "Validação da fonte"]],
    ["calculos", "Cálculos", ["Cálculo solicitado", "Parâmetros", "Memória do cálculo"]],
    ["recursos", "Recursos", ["Recursos em acompanhamento", "Prazos relacionados", "Documentos do recurso"]],
    ["audiencia", "Audiência", ["Audiências agendadas", "Transcrição autorizada", "Atas para revisão"]],
    ["financeiro", "Financeiro", ["Lançamentos", "Honorários", "Relatórios"]],
    ["gestao", "Gestão", ["Indicadores", "Papéis do escritório", "Configuração do espaço"]],
] as const;

function CatalogScreen({ screen }: { screen: CatalogScreenId }) {
    const content = catalogContent[screen];
    const [officeSection, setOfficeSection] = useState<(typeof officeSections)[number][0]>("prazos");
    const selectedOffice = officeSections.find(([id]) => id === officeSection) ?? officeSections[0];
    const blocks = screen === "escritorio" ? selectedOffice[2] : content.blocks;
    const title = screen === "escritorio" ? selectedOffice[1] : help[screen].title;
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">{content.kicker}</p><h2>{title}</h2><p>{content.description}</p></div><span className="dz23-planning">Em planejamento</span></div>{screen === "escritorio" && <div className="dz23-case-tabs" role="tablist" aria-label="Módulos do escritório">{officeSections.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={officeSection === id} className={officeSection === id ? "active" : ""} onClick={() => setOfficeSection(id)}>{label}</button>)}</div>}<div className="dz23-panel dz23-stage-grid">{blocks.map((block) => <div className="dz23-stage-block" key={block}><strong>{block}</strong><span>Será habilitado após contrato, permissões e homologação.</span></div>)}<p className="dz23-notice">Esta tela não apresenta dados fictícios nem declara uma função operacional que ainda não foi validada.</p></div></div>;
}

function CasesScreen({ onNavigate, cases, loading, error, onOpen }: { onNavigate: (screen: Screen) => void; cases: LocalCase[]; loading: boolean; error: string | null; onOpen: (id: string) => void }) {
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">TRABALHO</p><h2>Casos</h2><p>{loading ? "Carregando seus casos…" : cases.length ? `${cases.length} caso(s) disponível(is) neste computador.` : "Neste computador, ainda não há casos disponíveis."}</p></div><button type="button" className="dz23-primary" onClick={() => onNavigate("novo")}>Novo caso</button></div>{error && <p className="dz23-error" role="alert">{error}</p>}{loading ? <div className="dz23-empty-state"><p>Carregando casos…</p></div> : cases.length > 0 ? <div className="dz23-stack">{cases.map((item) => <div className="dz23-case-row" key={item.id}><div><span className="dz23-kicker">CASO</span><h3>{item.name}</h3><p>Os autos e documentos permanecem sob as permissões do servidor.</p></div><button type="button" className="dz23-secondary" onClick={() => onOpen(item.id)}>Abrir caso</button></div>)}</div> : <div className="dz23-empty-state"><FolderOpen size={28} /><h3>Nenhum caso criado</h3><p>Crie o primeiro caso para começar a organizar autos e evidências.</p><button type="button" className="dz23-secondary" onClick={() => onNavigate("novo")}>Criar caso</button></div>}</div>;
}

function NewCaseScreen({ onNavigate, onCreate }: { onNavigate: (screen: Screen) => void; onCreate: (name: string, area: string) => Promise<void> }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError(null);
        const data = new FormData(event.currentTarget);
        const client = String(data.get("client") ?? "").trim();
        const opposing = String(data.get("opposing") ?? "").trim();
        const area = String(data.get("area") ?? "").trim();
        if (!client || !opposing || !area) { setError("Preencha cliente, parte contrária e área do Direito."); setBusy(false); return; }
        try { await onCreate(`${client} contra ${opposing}`, area); } catch { setError("Não foi possível criar o caso. Verifique a conexão local e tente novamente."); setBusy(false); }
    }
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">TRABALHO</p><h2>Novo caso</h2><p>Preencha o básico. Você poderá anexar os documentos na próxima etapa.</p></div></div><form className="dz23-panel dz23-form-grid" onSubmit={submit}><label className="dz23-field"><span>Cliente</span><input name="client" required placeholder="Nome da cliente ou do cliente" /></label><label className="dz23-field"><span>Parte contrária</span><input name="opposing" required placeholder="Nome da parte contrária" /></label><label className="dz23-field"><span>Área do Direito</span><select name="area" required defaultValue=""><option value="" disabled>Escolha uma área</option><option>Consumidor</option><option>Trabalhista</option><option>Cível</option><option>Criminal</option><option>Outra área</option></select></label><label className="dz23-field dz23-field-wide"><span>O que aconteceu</span><textarea name="description" rows={5} placeholder="Descreva os fatos com suas palavras" /></label>{error && <p className="dz23-error dz23-field-wide" role="alert">{error}</p>}<div className="dz23-actions dz23-field-wide"><button type="submit" className="dz23-primary" disabled={busy}>{busy ? "Criando…" : "Criar caso"}</button><button type="button" className="dz23-secondary" onClick={() => onNavigate("inicio")} disabled={busy}>Cancelar</button></div></form></div>; }

const caseStages: Array<{ id: CaseStage; label: string; icon: typeof FileText }> = [
    { id: "documentos", label: "Documentos", icon: FileText },
    { id: "sofia", label: "Sofia do caso", icon: Bot },
    { id: "inventario", label: "Inventário", icon: ListChecks },
    { id: "provas", label: "Provas", icon: CheckCircle2 },
    { id: "angulos", label: "Ângulos", icon: Grid2X2 },
    { id: "quadro", label: "Quadro", icon: ListChecks },
    { id: "debate", label: "Debate", icon: Bot },
    { id: "pedidos", label: "Pedidos", icon: Gavel },
    { id: "peca", label: "Peça", icon: FileText },
    { id: "tabela", label: "Tabela", icon: ListChecks },
    { id: "tribunal", label: "Tribunal", icon: Gavel },
    { id: "memoria", label: "Memória", icon: FolderOpen },
    { id: "aprovacoes", label: "Aprovações", icon: ShieldCheck },
    { id: "pronta", label: "Peça pronta", icon: CheckCircle2 },
];

function isInventoryStage(stage: CaseStage): boolean {
    return stage === "inventario";
}

function CaseFlow({ stage: activeStage, onStageChange, hasCase, caseId }: { stage: CaseStage; onStageChange: (stage: CaseStage) => void; hasCase: boolean; caseId: string | null }) {
    const [notice, setNotice] = useState("");
    const [uploading, setUploading] = useState(false);
    const [documents, setDocuments] = useState<Array<{ id: string; filename: string; status: string; fileType: string | null; pageCount: number | null; textlessPages: number | null }>>([]);
    const [documentsLoading, setDocumentsLoading] = useState(false);
    const [documentsError, setDocumentsError] = useState<string | null>(null);
    const stage = activeStage;
    const currentIndex = caseStages.findIndex((item) => item.id === stage);
    const selectStage = (next: CaseStage) => { setNotice(""); onStageChange(next); };
    async function refreshDocuments() {
        if (!caseId) return;
        setDocumentsLoading(true);
        setDocumentsError(null);
        try {
            const directory = await getProjectDirectoryLevel(caseId, { limit: 100 });
            setDocuments(directory.documents.map((document) => ({ id: document.id, filename: document.filename, status: document.status, fileType: document.file_type, pageCount: document.page_count, textlessPages: document.textless_page_count ?? null })));
        } catch {
            setDocumentsError("Não foi possível carregar os documentos deste caso.");
        } finally {
            setDocumentsLoading(false);
        }
    }
    useEffect(() => {
        if (!caseId) return;
        let active = true;
        getProjectDirectoryLevel(caseId, { limit: 100 })
            .then((directory) => {
                if (active) setDocuments(directory.documents.map((document) => ({ id: document.id, filename: document.filename, status: document.status, fileType: document.file_type, pageCount: document.page_count, textlessPages: document.textless_page_count ?? null })));
            })
            .catch(() => {
                if (active) setDocumentsError("Não foi possível carregar os documentos deste caso.");
            });
        return () => { active = false; };
    }, [caseId]);
    async function attachFiles(event: React.ChangeEvent<HTMLInputElement>) {
        const files = Array.from(event.target.files ?? []);
        event.currentTarget.value = "";
        if (!caseId || files.length === 0) return;
        setUploading(true);
        setNotice("");
        try {
            const outcomes = await uploadProjectDocuments(caseId, files.map((file) => ({ file })));
            const failed = outcomes.filter((outcome) => outcome.status !== "completed");
            setNotice(failed.length === 0 ? `${outcomes.length} arquivo(s) enviado(s) para a fila de leitura.` : `${failed.length} arquivo(s) não puderam ser enviados; revise a fila.`);
            await refreshDocuments();
        } catch {
            setNotice("Não foi possível enviar os arquivos. Nenhum documento foi considerado confirmado.");
        } finally { setUploading(false); }
    }
    if (!hasCase) return <div className="dz23-empty-state"><FolderOpen size={28} /><h3>Nenhum caso selecionado</h3><p>Crie um caso antes de abrir os autos.</p></div>;
    const documentRows = documents.map((document) => (
        <div className="dz23-document-row" key={document.id}>
            <FileText size={17} aria-hidden="true" />
            <span>{document.filename}</span>
            <span className="dz23-planning">
                {document.status === "ready" ? "Pronto para leitura" : document.status === "error" ? "Erro" : "Na fila de leitura"}
            </span>
            <small>
                {document.pageCount == null
                    ? "Páginas ainda não calculadas"
                    : `${document.pageCount} página(s)${document.textlessPages ? ` · ${document.textlessPages} sem texto` : ""}`}
                {document.fileType ? ` · ${document.fileType.toUpperCase()}` : ""}
            </small>
        </div>
    ));
    if (isInventoryStage(activeStage)) {
        return <InventorySummary stage={activeStage} onStageChange={onStageChange} documents={documents} loading={documentsLoading} error={documentsError} onRefresh={() => void refreshDocuments()} />;
    }
    if (activeStage === "provas") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Provas" description="Vincule cada afirmação a uma fonte dos autos. Esta casca não inventa provas nem conclusões." blocks={["Afirmações sem prova", "Matriz de provas", "Origem e estado de conferência"]} />;
    if (activeStage === "sofia") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Sofia do caso" description="A Sofia organiza o contexto do caso, mas não substitui a análise nem a decisão do advogado." blocks={["Resumo do caso", "Perguntas em aberto", "Próximos passos"]} />;
    if (activeStage === "angulos") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Ângulos" description="Compare perspectivas possíveis sem apresentar uma conclusão jurídica automática." blocks={["Fatos relevantes", "Teses a comparar", "Pontos de atenção"]} />;
    if (activeStage === "quadro") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Quadro" description="Organize pessoas, fatos, documentos e relações com origem rastreável." blocks={["Partes e relações", "Linha do tempo", "Itens para confirmar"]} />;
    if (activeStage === "debate") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Debate multi-IA" description="A Sala de Debate será habilitada quando houver autos, fontes e conexão autorizada de IA." blocks={["Defesa", "Crítico", "Avaliador", "Auditor"]} />;
    if (activeStage === "pedidos") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Pedidos" description="Organize pedidos somente depois de relacioná-los aos fatos e às evidências confirmadas." blocks={["Pedidos identificados", "Evidências relacionadas", "Pontos para revisão"]} />;
    if (activeStage === "peca") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Peça" description="A redação só avança com fontes conferidas, citações válidas e revisão humana." blocks={["Estrutura da peça", "Citações a validar", "Alterações da IA"]} />;
    if (activeStage === "tabela") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Tabela do caso" description="Compare dados do caso com a origem de cada linha e a revisão necessária." blocks={["Dados estruturados", "Fonte de cada linha", "Colunas para revisar"]} />;
    if (activeStage === "tribunal") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Tribunal" description="Consultas oficiais dependem de integração homologada e não podem ser simuladas." blocks={["Tribunal e processo", "Movimentos oficiais", "Última consulta"]} />;
    if (activeStage === "memoria") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Memória" description="Memória do caso só pode guardar informações autorizadas, com retenção e exclusão controladas." blocks={["Fatos autorizados", "Decisões registradas", "Retenção e exclusão"]} />;
    if (activeStage === "aprovacoes") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Aprovações" description="A aprovação é sempre humana e permanece bloqueada até o caso ter autos e fontes conferidas." status="Aprovação indisponível" blocks={["Aprovação do advogado", "Pendências obrigatórias", "Histórico de decisões"]} />;
    if (activeStage === "pronta") return <CaseStageSurface stage={activeStage} onStageChange={onStageChange} title="Peça pronta" description="Nenhuma peça pronta existe neste caso. O programa não cria documento fictício." status="Em planejamento" blocks={["Documento aprovado", "Exportação", "Auditoria"]} />;
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">CASO LOCAL</p><h2>Caso criado por você</h2><p>Autos e informações ficam neste computador até uma conexão autorizada.</p></div><span className="dz23-planning">Processo ainda não anexado</span></div><div className="dz23-case-tabs" role="tablist" aria-label="Etapas do caso">{caseStages.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={stage === id} className={stage === id ? "active" : ""} onClick={() => selectStage(id)}><Icon size={16} aria-hidden="true" />{label}</button>)}</div><div className="dz23-panel dz23-case-panel"><p className="dz23-kicker">{String(currentIndex + 1).padStart(2, "0")} / {String(caseStages.length).padStart(2, "0")}</p><h3>{caseStages[currentIndex].label}</h3>{stage === "documentos" && <><p>Anexe os autos para começar. A fila de leitura, arquivos repetidos, senha e tipo recusado ficam nesta etapa.</p><label className="dz23-upload-button dz23-secondary">{uploading ? "Enviando…" : "Anexar documentos"}<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.tiff,.zip" onChange={attachFiles} disabled={uploading} /></label><div className="dz23-document-list" aria-live="polite"><div className="dz23-document-list-heading"><strong>Documentos deste caso</strong><button type="button" className="dz23-link-button" onClick={() => void refreshDocuments()} disabled={documentsLoading}>{documentsLoading ? "Atualizando…" : "Atualizar"}</button></div>{documentsError && <p className="dz23-error" role="alert">{documentsError}</p>}{documentsLoading && documents.length === 0 && <p className="dz23-muted">Carregando documentos…</p>}{!documentsLoading && !documentsError && documents.length === 0 && <p className="dz23-muted">Nenhum documento anexado.</p>}{documentRows}</div></>}{stage === "inventario" && <><p>O inventário será montado a partir dos documentos confirmados. Nenhum número de página é inventado.</p><span className="dz23-planning">Aguardando leitura dos autos</span></>}{stage === "pedidos" && <><p>Os pedidos serão organizados com suas evidências. Esta tela não promete resultado nem chance de ganhar.</p><span className="dz23-planning">Em planejamento</span></>}{stage === "peca" && <><p>A peça só pode avançar depois da conferência das citações e das mudanças da IA.</p><span className="dz23-planning">Aguardando autos e citações</span></>}{stage === "aprovacoes" && <><p>A aprovação é sempre humana e ficará bloqueada até existirem autos, citações confirmadas e segundo fator.</p><span className="dz23-planning">Aprovação indisponível</span></>}{stage === "pronta" && <><p>Nenhuma peça pronta existe neste caso. O programa não cria documento fictício.</p><span className="dz23-planning">Em planejamento</span></>}{notice && <p className="dz23-notice" role="status">{notice}</p>}</div><div className="dz23-case-navigation"><button type="button" className="dz23-secondary" disabled={currentIndex === 0} onClick={() => selectStage(caseStages[currentIndex - 1].id)}>Anterior</button><button type="button" className="dz23-primary" disabled={currentIndex === caseStages.length - 1} onClick={() => selectStage(caseStages[currentIndex + 1].id)}>Próxima etapa</button></div></div>;
}

function CaseStageTabs({ stage, onStageChange }: { stage: CaseStage; onStageChange: (stage: CaseStage) => void }) {
    return <div className="dz23-case-tabs" role="tablist" aria-label="Etapas do caso">{caseStages.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={stage === id} className={stage === id ? "active" : ""} onClick={() => onStageChange(id)}><Icon size={16} aria-hidden="true" />{label}</button>)}</div>;
}

function InventorySummary({ stage, onStageChange, documents, loading, error, onRefresh }: { stage: CaseStage; onStageChange: (stage: CaseStage) => void; documents: Array<{ id: string; filename: string; status: string; fileType: string | null; pageCount: number | null; textlessPages: number | null }>; loading: boolean; error: string | null; onRefresh: () => void }) {
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">CASO · AUTOS</p><h2>Inventário</h2><p>Resumo dos documentos retornados pelo diretório autorizado do caso.</p></div><button type="button" className="dz23-secondary" onClick={onRefresh} disabled={loading}>{loading ? "Atualizando…" : "Atualizar"}</button></div><CaseStageTabs stage={stage} onStageChange={onStageChange} /><div className="dz23-panel"><div className="dz23-inventory-summary"><div><strong>{documents.length}</strong><span>arquivo(s) localizado(s)</span></div><div><strong>{documents.reduce((total, document) => total + (document.pageCount ?? 0), 0)}</strong><span>página(s) calculada(s)</span></div><div><strong>{documents.reduce((total, document) => total + (document.textlessPages ?? 0), 0)}</strong><span>página(s) sem texto</span></div></div>{error && <p className="dz23-error" role="alert">{error}</p>}{loading && <p className="dz23-muted">Carregando inventário…</p>}{!loading && !error && documents.length === 0 && <p className="dz23-muted">Nenhum documento foi localizado neste caso.</p>}{documents.length > 0 && <div className="dz23-inventory-table" role="table" aria-label="Inventário documental"><div className="dz23-inventory-row dz23-inventory-header" role="row"><strong role="columnheader">Arquivo</strong><strong role="columnheader">Situação</strong><strong role="columnheader">Origem</strong></div>{documents.map((document) => <div className="dz23-inventory-row" role="row" key={document.id}><span role="cell">{document.filename}</span><span role="cell">{document.status === "ready" ? "Enumerado" : document.status === "error" ? "Falhou" : "Pendente"}</span><span role="cell">Diretório autorizado do caso</span></div>)}</div>}<p className="dz23-notice">As páginas, a classificação de peças e os links para folhas dependem da ligação homologada ao motor jurídico. Este resumo não afirma inventário completo.</p></div></div>;
}

function CaseStageSurface({ stage, onStageChange, title, description, status = "Aguardando motor jurídico", blocks }: { stage: CaseStage; onStageChange: (stage: CaseStage) => void; title: string; description: string; status?: string; blocks: string[] }) {
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">CASO · ANÁLISE</p><h2>{title}</h2><p>{description}</p></div><span className="dz23-planning">{status}</span></div><CaseStageTabs stage={stage} onStageChange={onStageChange} /><div className="dz23-panel dz23-stage-grid">{blocks.map((block) => <div className="dz23-stage-block" key={block}><strong>{block}</strong><span>Será exibido após a validação dos autos e das fontes.</span></div>)}<p className="dz23-notice">Nenhuma informação jurídica foi inventada nesta tela. A intervenção e a decisão continuam humanas.</p></div></div>;
}

function ConnectAiScreen() { return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">CONEXÕES</p><h2>Conectar minha IA</h2><p>Escolha uma forma oficial de usar uma IA. A conexão real será habilitada após a homologação.</p></div></div><div className="dz23-ai-grid">{["ChatGPT", "Claude", "OpenRouter"].map((provider) => <div className="dz23-panel" key={provider}><div className="dz23-card-heading"><div className="dz23-icon-tile"><Bot size={19} /></div><h3>{provider}</h3></div><p>Conexão pela conta oficial, com autorização mínima e segundo fator quando exigido.</p><span className="dz23-planning">Em planejamento</span><button type="button" className="dz23-secondary" disabled>Conectar</button></div>)}</div><div className="dz23-notice"><ShieldCheck size={18} /><span>O programa nunca pede sua senha da conta da IA e nunca exibe uma chave guardada.</span></div></div>; }

const configSections = [
    ["ia", "Inteligência artificial", "Conexões oficiais e permissões mínimas."],
    ["modelos", "Modelos", "Modelos disponíveis e escolha automática."],
    ["integracoes", "Integrações", "Serviços externos autorizados por este computador."],
    ["pessoas", "Pessoas", "Usuários e papéis do espaço de trabalho."],
    ["conectados", "Dispositivos conectados", "Sessões e dispositivos autorizados."],
    ["perfil", "Perfil", "Dados básicos da conta e preferências."],
    ["copia", "Cópia de segurança", "Proteção dos dados locais e restauração."],
    ["auditoria", "Auditoria", "Eventos relevantes e decisões rastreáveis."],
    ["atualizacao", "Atualização", "Versão do programa e notas de atualização."],
    ["dados", "Dados e privacidade", "Retenção, exportação e exclusão autorizada."],
    ["sobre", "Sobre o DZ23", "Identidade do programa, licença e suporte."],
] as const;

function ConfigScreen({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
    const [section, setSection] = useState<(typeof configSections)[number][0]>("ia");
    const current = configSections.find(([id]) => id === section) ?? configSections[0];
    return <div className="dz23-stack"><div className="dz23-page-heading"><div><p className="dz23-kicker">PROGRAMA</p><h2>Configurações</h2><p>Preferências, segurança e conexões do seu espaço de trabalho.</p></div></div><div className="dz23-config-layout"><nav className="dz23-settings-list" aria-label="Seções de configurações">{configSections.map(([id, label, description]) => <button key={id} type="button" className={section === id ? "active" : ""} onClick={() => setSection(id)}><Settings2 size={19} /><span><strong>{label}</strong><small>{description}</small></span><ChevronRight size={17} /></button>)}</nav><div className="dz23-panel dz23-config-detail"><p className="dz23-kicker">CONFIGURAÇÕES · {current[0].toUpperCase()}</p><h3>{current[1]}</h3><p>{current[2]}</p>{section === "ia" && <button type="button" className="dz23-primary" onClick={() => onNavigate("ia")}>Abrir conexões de IA</button>}{section !== "ia" && <span className="dz23-planning">Em planejamento</span>}<p className="dz23-notice">Nenhuma alteração sensível é aplicada nesta casca. A disponibilidade depende do contrato, da autenticação e da homologação correspondente.</p></div></div></div>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="dz23-modal-backdrop" role="presentation" onMouseDown={onClose}><div className="dz23-modal" role="dialog" aria-modal="true" aria-labelledby="dz23-modal-title" onMouseDown={(event) => event.stopPropagation()}><div className="dz23-modal-heading"><h2 id="dz23-modal-title">{title}</h2><button type="button" className="dz23-icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button></div>{children}</div></div>; }
