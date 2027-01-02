import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
    AboutSettingsPage,
    BackupSettingsPage,
    ConnectedProgramsSettingsPage,
} from "./ReferenceSettingsPages";

describe("páginas de configurações da árvore do produto", () => {
    it("expõe a cópia como tela real, vazia e sem ação de escrita fingida", () => {
        render(<BackupSettingsPage />);

        expect(screen.getByTestId("backup-settings")).toBeInTheDocument();
        expect(screen.getByText("Nenhuma cópia registrada")).toBeVisible();
        expect(screen.getByRole("button", { name: "Criar cópia agora" })).toBeDisabled();
        expect(screen.getByText(/contrato de armazenamento local/)).toBeVisible();
    });

    it("expõe conexões como vazio e informa por que o convite está bloqueado", () => {
        render(<ConnectedProgramsSettingsPage />);

        expect(screen.getByTestId("connected-programs-settings")).toBeInTheDocument();
        expect(screen.getByText("Nenhum programa conectado")).toBeVisible();
        expect(screen.getByRole("button", { name: "Conectar outro programa" })).toBeDisabled();
        expect(screen.getByText(/contrato de conexão/)).toBeVisible();
        expect(screen.getByText(/Capability pendente: programas conectados/)).toBeVisible();
    });

    it("mostra Sobre com estado estático verificável e conferência explicitamente indisponível", () => {
        render(<AboutSettingsPage />);

        expect(screen.getByTestId("about-settings")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveAttribute("data-state", "success");
        expect(screen.getByRole("button", { name: "Conferência indisponível" })).toBeDisabled();
        expect(screen.getByText(/Versão não informada neste ambiente/)).toBeVisible();
    });
});
