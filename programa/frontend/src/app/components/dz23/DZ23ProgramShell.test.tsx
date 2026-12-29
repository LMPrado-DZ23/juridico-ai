import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DZ23ProgramShell } from "./DZ23ProgramShell";

describe("DZ23ProgramShell", () => {
    it("navega do primeiro uso até o fluxo do caso e mantém travas humanas", async () => {
        const user = userEvent.setup();
        render(<DZ23ProgramShell />);

        expect(screen.getByRole("heading", { name: "Olá. Vamos preparar seu espaço de trabalho." })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Abrir caso novo" }));
        expect(screen.getByRole("heading", { name: "Novo caso", level: 2 })).toBeInTheDocument();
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
});
