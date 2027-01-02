import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HelpSettingsPage } from "./HelpSettingsPage";

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { email: "advogada@example.test" } }),
}));

vi.mock("@/app/lib/authEvents", () => ({ authenticatedFetch: vi.fn() }));

describe("HelpSettingsPage", () => {
    beforeEach(() => {
        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: true,
        });
    });

    it("busca tópicos locais e informa vazio sem depender do backend", async () => {
        const user = userEvent.setup();
        render(<HelpSettingsPage />);

        await user.type(screen.getByRole("textbox", { name: "Buscar na ajuda" }), "não existe");

        expect(screen.getByText("Nenhum tópico encontrado")).toBeVisible();
        expect(screen.getByRole("button", { name: "Pedir ajuda" })).toBeDisabled();
    });

    it("mostra o estado offline e bloqueia o envio", async () => {
        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: false,
        });
        render(<HelpSettingsPage />);

        expect(screen.getByText(/Sem internet/)).toBeVisible();
        expect(screen.getByRole("button", { name: "Pedir ajuda" })).toBeDisabled();
    });

    it("expõe o resumo do payload antes de qualquer envio", async () => {
        const user = userEvent.setup();
        render(<HelpSettingsPage />);

        await user.click(screen.getByRole("button", { name: "Ver o que será enviado" }));

        expect(screen.getByTestId("help-payload")).toHaveTextContent("Nada é enviado");
    });
});
