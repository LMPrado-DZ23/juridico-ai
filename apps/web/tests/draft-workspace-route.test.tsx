import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DraftWorkspaceRoute } from "@/modules/legal-documents/components/DraftWorkspaceRoute";

type Navigation = { current: { pathname: string }; next: { pathname: string } };
type ChildProps = { onDirtyChange: (dirty: boolean) => void };

const mocks = vi.hoisted(() => ({
  blocker:
    vi.fn<
      (options: {
        shouldBlockFn: (navigation: Navigation) => boolean;
        enableBeforeUnload: boolean;
      }) => void
    >(),
}));

vi.mock("@tanstack/react-router", () => ({ useBlocker: mocks.blocker }));
vi.mock("@/modules/legal-documents/components/DraftWorkspace", () => ({
  DraftWorkspace: ({ onDirtyChange }: ChildProps) => (
    <>
      <button onClick={() => onDirtyChange(true)}>Alterar minuta</button>
      <button onClick={() => onDirtyChange(false)}>Salvar minuta</button>
    </>
  ),
}));

function setup() {
  render(<DraftWorkspaceRoute userId="usuario-a" companyId="empresa-a" canCreate canEdit />);
  const options = mocks.blocker.mock.calls.at(-1)?.[0];
  if (!options) throw new Error("Bloqueador não registrado.");
  return {
    options,
    navigate: (pathname: string) =>
      options.shouldBlockFn({ current: { pathname: "/minutas" }, next: { pathname } }),
  };
}

afterEach(cleanup);

describe("navegação da área de minutas", () => {
  it("permite sair quando não há alterações locais", () => {
    const confirm = vi.spyOn(window, "confirm");
    const { navigate, options } = setup();
    expect(options.enableBeforeUnload).toBe(false);
    expect(navigate("/processos")).toBe(false);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("não pergunta ao permanecer na mesma rota, mesmo com alterações", () => {
    const confirm = vi.spyOn(window, "confirm");
    const { navigate } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Alterar minuta" }));
    expect(navigate("/minutas")).toBe(false);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("bloqueia a saída cancelada e permite a saída confirmada", () => {
    const confirm = vi
      .spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    const { navigate } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Alterar minuta" }));
    expect(navigate("/processos")).toBe(true);
    expect(navigate("/processos")).toBe(false);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(confirm).toHaveBeenCalledWith("Há alterações locais nesta minuta. Sair sem salvar?");
  });

  it("permite sair sem confirmação depois de salvar", () => {
    const confirm = vi.spyOn(window, "confirm");
    const { navigate } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Alterar minuta" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar minuta" }));
    expect(navigate("/processos")).toBe(false);
    expect(confirm).not.toHaveBeenCalled();
  });
});
