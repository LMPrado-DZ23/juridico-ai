import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HelpSettingsPage } from "./HelpSettingsPage";

const { authenticatedFetch } = vi.hoisted(() => ({ authenticatedFetch: vi.fn() }));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({ user: { email: "advogada@example.test" } }),
}));

vi.mock("@/app/lib/authEvents", () => ({ authenticatedFetch }));

describe("HelpSettingsPage", () => {
    beforeEach(() => {
        authenticatedFetch.mockReset();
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

    async function fillAndSubmit() {
        const user = userEvent.setup();
        render(<HelpSettingsPage />);
        await user.type(screen.getByLabelText("Assunto"), "Falha na conferência");
        await user.type(screen.getByLabelText("Mensagem"), "A página não abriu.");
        await user.click(screen.getByRole("button", { name: "Pedir ajuda" }));
        return user;
    }

    it("envia Ajuda com sucesso e mantém o feedback de conclusão", async () => {
        authenticatedFetch.mockResolvedValue(new Response(null, { status: 204 }));

        await fillAndSubmit();

        expect(authenticatedFetch).toHaveBeenCalledWith(
            "/api/support",
            expect.objectContaining({ method: "POST" }),
        );
        expect(await screen.findByText("Pedido enviado com sucesso.")).toBeVisible();
        expect(screen.queryByDisplayValue("Falha na conferência")).toBeNull();
    });

    it.each([400, 503])("preserva o texto quando Ajuda retorna %s", async (status) => {
        authenticatedFetch.mockResolvedValue(
            new Response(JSON.stringify({ detail: "falha sintética" }), { status }),
        );

        await fillAndSubmit();

        expect(await screen.findByRole("alert")).toBeVisible();
        expect(screen.getByDisplayValue("Falha na conferência")).toBeInTheDocument();
        expect(screen.getByDisplayValue("A página não abriu.")).toBeInTheDocument();
    });

    it.each([new TypeError("Failed to fetch"), new Error("timeout")])(
        "preserva o texto quando Ajuda falha por rede ou timeout",
        async (cause) => {
            authenticatedFetch.mockRejectedValue(cause);

            await fillAndSubmit();

            expect(await screen.findByRole("alert")).toBeVisible();
            expect(screen.getByDisplayValue("Falha na conferência")).toBeInTheDocument();
            expect(screen.getByDisplayValue("A página não abriu.")).toBeInTheDocument();
        },
    );
});
