import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileEditor } from "../src/modules/profile/ProfileEditor";
import { ProfileEditError } from "../src/modules/profile/service";

afterEach(cleanup);

describe("editor de perfil", () => {
  it("mantém a gravação bloqueada sem integração", () => {
    render(<ProfileEditor fullName="Nome inicial" email="conta@example.test" />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Outro nome" } });
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeDisabled();
    expect(screen.getByLabelText("E-mail da conta")).toHaveAttribute("readonly");
  });
  it("salva apenas nome válido e exibe o valor confirmado", async () => {
    const update = vi.fn().mockResolvedValue({ fullName: "Nome confirmado" });
    render(<ProfileEditor fullName="Nome inicial" port={{ update }} />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: " " } });
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: " Novo nome " } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await screen.findByText("Perfil atualizado.");
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledWith({ fullName: "Novo nome" }, expect.any(AbortSignal));
    expect(screen.getByLabelText("Nome")).toHaveValue("Nome confirmado");
  });
  it("preserva o rascunho em falha de sessão e permite cancelar", async () => {
    const update = vi.fn().mockRejectedValue(new ProfileEditError("session"));
    render(<ProfileEditor fullName="Nome inicial" port={{ update }} />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await screen.findByText(/Sua sessão ou empresa mudou/);
    expect(screen.getByLabelText("Nome")).toHaveValue("Rascunho");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByLabelText("Nome")).toHaveValue("Nome inicial");
  });
  it("aborta a operação ao desmontar", async () => {
    let captured: AbortSignal | undefined;
    const update = vi.fn((_input: unknown, signal: AbortSignal) => {
      captured = signal;
      return new Promise<{ fullName: string }>(() => {});
    });
    const view = render(<ProfileEditor fullName="Nome inicial" port={{ update }} />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    view.unmount();
    expect(captured?.aborted).toBe(true);
  });
});
