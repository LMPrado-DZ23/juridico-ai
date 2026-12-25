import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileEditor } from "@/modules/profile/ProfileEditor";

afterEach(cleanup);

describe("edição do perfil", () => {
  it("não confirma alterações sem conexão autenticada", () => {
    render(<ProfileEditor fullName="Nome sintético" email="teste@example.test" />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Outro nome" } });
    expect(
      (screen.getByRole("button", { name: "Salvar alterações" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("Nome sintético");
  });
  it("confirma somente o resultado retornado pelo servidor", async () => {
    const update = vi.fn().mockResolvedValue({ fullName: "Nome confirmado" });
    render(<ProfileEditor fullName="Nome inicial" port={{ update }} />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Nome alterado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() => expect(screen.getByText("Perfil atualizado.")).toBeTruthy());
    expect((screen.getByLabelText("Nome") as HTMLInputElement).value).toBe("Nome confirmado");
    expect(update).toHaveBeenCalledOnce();
  });
});
