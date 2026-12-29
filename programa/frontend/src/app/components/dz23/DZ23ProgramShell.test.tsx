import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DZ23ProgramShell } from "./DZ23ProgramShell";

const { createProject, getProjectDirectoryLevel, listProjects } = vi.hoisted(() => ({ createProject: vi.fn(), getProjectDirectoryLevel: vi.fn(), listProjects: vi.fn() }));
vi.mock("@/app/lib/mikeApi", () => ({
    createProject,
    getProjectDirectoryLevel,
    listProjects,
    uploadProjectDocuments: vi.fn(),
}));

describe("DZ23ProgramShell", () => {
    beforeEach(() => {
        createProject.mockReset();
        listProjects.mockReset();
        listProjects.mockResolvedValue([]);
        getProjectDirectoryLevel.mockReset();
        getProjectDirectoryLevel.mockResolvedValue({ documents: [], folders: [], documentsHasMore: false });
        createProject.mockResolvedValue({ id: "case-local-1", name: "Cliente de teste contra Parte de teste" });
    });
    it("navega do primeiro uso até o fluxo do caso e mantém travas humanas", async () => {
        const user = userEvent.setup();
        render(<DZ23ProgramShell />);

        expect(screen.getByRole("heading", { name: "Olá. Vamos preparar seu espaço de trabalho." })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Abrir caso novo" }));
        expect(screen.getByRole("heading", { name: "Novo caso", level: 2 })).toBeInTheDocument();
        await user.type(screen.getByPlaceholderText("Nome da cliente ou do cliente"), "Cliente de teste");
        await user.type(screen.getByPlaceholderText("Nome da parte contrária"), "Parte de teste");
        await user.selectOptions(screen.getByRole("combobox", { name: "Área do Direito" }), "Consumidor");
        await user.click(screen.getByRole("button", { name: "Criar caso" }));

        expect(screen.getByRole("heading", { name: "Caso criado por você" })).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Aprovações" }));
        expect(screen.getByText("Aprovação indisponível")).toBeInTheDocument();
        expect(screen.getByText(/aprovação é sempre humana/i)).toBeInTheDocument();

        await user.click(screen.getByRole("tab", { name: "Peça pronta" }));
        expect(screen.getByText(/Nenhuma peça pronta existe neste caso/)).toBeInTheDocument();
    });

    it("oferece busca, ajuda e tema sem inserir segredo ou chamar rede", async () => {
        const user = userEvent.setup();
        render(<DZ23ProgramShell />);

        await user.click(screen.getByRole("button", { name: "Buscar" }));
        expect(screen.getByRole("dialog", { name: "Buscar" })).toBeInTheDocument();
        await user.type(screen.getByPlaceholderText("Digite uma tela ou ação"), "IA");
        expect(screen.getAllByRole("button", { name: "Conectar minha IA" }).length).toBeGreaterThanOrEqual(2);
        await user.click(screen.getByRole("button", { name: "Fechar" }));

        await user.click(screen.getByRole("button", { name: "Como usar esta tela" }));
        expect(screen.getByRole("dialog", { name: "Sofia" })).toBeInTheDocument();
    });

    it("expõe os grupos principais da casca oficial sem declarar módulos indisponíveis como ativos", async () => {
        const user = userEvent.setup();
        render(<DZ23ProgramShell />);

        await user.click(screen.getByRole("button", { name: "Biblioteca" }));
        expect(screen.getByRole("heading", { name: "Biblioteca", level: 2 })).toBeInTheDocument();
        expect(screen.getByText("Em planejamento")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Escritório" }));
        expect(screen.getByRole("heading", { name: "Escritório", level: 1 })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Prazos", level: 2 })).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Agenda" }));
        expect(screen.getByRole("heading", { name: "Agenda", level: 2 })).toBeInTheDocument();
        expect(screen.getByText("Audiências")).toBeInTheDocument();
    });

    it("navega pelas subáreas de configurações sem aplicar alterações sensíveis", async () => {
        const user = userEvent.setup();
        render(<DZ23ProgramShell />);

        await user.click(screen.getByRole("button", { name: "Configurações" }));
        expect(screen.getByRole("heading", { name: "Configurações", level: 2 })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Auditoria/ }));
        expect(screen.getByRole("heading", { name: "Auditoria", level: 3 })).toBeInTheDocument();
        expect(screen.getByText(/Nenhuma alteração sensível/)).toBeInTheDocument();
    });

    it("reabre um caso persistido pelo contrato de listagem", async () => {
        const user = userEvent.setup();
        listProjects.mockResolvedValue([{ id: "case-persisted-1", name: "Cliente salvo contra Parte salva" }]);
        render(<DZ23ProgramShell />);

        await user.click(await screen.findByRole("button", { name: "Casos" }));
        expect(await screen.findByRole("heading", { name: "Cliente salvo contra Parte salva" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Abrir caso" }));
        expect(screen.getByRole("heading", { name: "Caso criado por você" })).toBeInTheDocument();
        expect(listProjects).toHaveBeenCalledTimes(1);
    });

    it("exibe os documentos devolvidos pelo diretório autorizado do caso", async () => {
        const user = userEvent.setup();
        listProjects.mockResolvedValue([{ id: "case-doc-1", name: "Caso com documento" }]);
        getProjectDirectoryLevel.mockResolvedValue({
            documents: [{ id: "doc-1", filename: "autos-sinteticos.pdf", status: "ready", page_count: 12, textless_page_count: 2, file_type: "pdf" }],
            folders: [],
            documentsHasMore: false,
        });
        render(<DZ23ProgramShell />);

        await user.click(await screen.findByRole("button", { name: "Casos" }));
        await user.click(screen.getByRole("button", { name: "Abrir caso" }));
        expect(await screen.findByText("autos-sinteticos.pdf")).toBeInTheDocument();
        expect(screen.getByText("Pronto para leitura")).toBeInTheDocument();
        expect(screen.getByText("12 página(s) · 2 sem texto · PDF")).toBeInTheDocument();
        expect(getProjectDirectoryLevel).toHaveBeenCalledWith("case-doc-1", { limit: 100 });
        await user.click(screen.getByRole("tab", { name: "Inventário" }));
        expect(screen.getByRole("heading", { name: "Inventário" })).toBeInTheDocument();
        expect(screen.getByRole("cell", { name: "Diretório autorizado do caso" })).toBeInTheDocument();
        expect(screen.getByText(/inventário completo/i)).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Provas" }));
        expect(screen.getByRole("heading", { name: "Provas" })).toBeInTheDocument();
        expect(screen.getByText("Aguardando motor jurídico")).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Debate" }));
        expect(screen.getByRole("heading", { name: "Debate multi-IA" })).toBeInTheDocument();
    });
});
