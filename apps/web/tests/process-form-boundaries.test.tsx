import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProcessFormDialog } from "../src/modules/legal-process/components/ProcessFormDialog";
import type { Process } from "../src/modules/legal-process/types";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  clients: { isLoading: false, isSuccess: false, isError: true, data: undefined },
}));

vi.mock("../src/modules/legal-process/hooks/use-process", () => ({
  useCreateProcess: () => ({ mutateAsync: mocks.create, isPending: false }),
  useUpdateProcess: () => ({ mutateAsync: mocks.update, isPending: false }),
  useProcessClients: () => mocks.clients,
  useProcessClasses: () => ({ isLoading: false, isSuccess: false, isError: true }),
  useProcessSubjects: () => ({ isLoading: false, isSuccess: false, isError: true }),
  useProcessResponsibles: () => ({ isLoading: false, isSuccess: false, isError: true }),
}));

const existing = {
  id: "case-synthetic",
  title: "Caso sintético",
  process_number: "00000000000000000000",
  client_id: "client-synthetic",
  client: { id: "client-synthetic", name: "Cliente sintético" },
  value: 100,
  status: "active",
  priority: "medium",
  created_at: "2026-01-01",
} as Process;

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("formulário de processo", () => {
  it("associa erros aos campos e foca o primeiro campo inválido", async () => {
    render(<ProcessFormDialog open onOpenChange={vi.fn()} />);
    const title = await screen.findByLabelText("Título do processo");
    fireEvent.submit(title.closest("form")!);
    await waitFor(() => expect(title).toHaveFocus());
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(title).toHaveAccessibleDescription("Informe um título para o processo.");
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("confirma o descarte e permite continuar editando", async () => {
    const close = vi.fn();
    render(<ProcessFormDialog open onOpenChange={close} process={existing} />);
    const title = await screen.findByLabelText("Título do processo");
    fireEvent.change(title, { target: { value: "Título alterado" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("alterações não salvas");
    fireEvent.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(title).toHaveValue("Título alterado");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Descartar alterações" }));
    expect(close).toHaveBeenCalledWith(false);
  });

  it("envia a remoção explícita do valor ao editar", async () => {
    mocks.update.mockResolvedValue({});
    const close = vi.fn();
    render(<ProcessFormDialog open onOpenChange={close} process={existing} />);
    const value = await screen.findByLabelText("Valor da causa");
    fireEvent.change(value, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar processo" }));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ value: null }) }),
    );
    expect(mocks.update).toHaveBeenCalledWith({ id: existing.id, data: { value: null } });
  });

  it("impede cadastro sem catálogo autorizado de clientes", async () => {
    render(<ProcessFormDialog open onOpenChange={vi.fn()} />);
    expect(
      await screen.findByText("Catálogo de clientes indisponível até a homologação."),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Salvar processo" })).toBeDisabled();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("informa a indisponibilidade dos catálogos e preserva o vínculo existente", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response());
    try {
      render(<ProcessFormDialog open onOpenChange={vi.fn()} process={existing} />);
      expect(
        await screen.findByText("Catálogo de clientes indisponível até a homologação."),
      ).toBeVisible();
      expect(screen.getByText("Catálogo de classes indisponível até a homologação.")).toBeVisible();
      expect(
        screen.getByText("Catálogo de assuntos indisponível até a homologação."),
      ).toBeVisible();
      fireEvent.change(screen.getByLabelText("Número do processo"), {
        target: { value: "11111111111111111111" },
      });
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("mantém o formulário aberto quando o envio falha", async () => {
    mocks.update.mockRejectedValue(new Error("falha sintética"));
    const close = vi.fn();
    const { rerender } = render(<ProcessFormDialog open onOpenChange={close} process={existing} />);
    await screen.findByDisplayValue("Caso sintético");
    fireEvent.click(screen.getByRole("button", { name: "Salvar processo" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(screen.getByRole("button", { name: "Fechar e verificar" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Salvar processo" })).not.toBeInTheDocument();
    expect(mocks.update).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();
    rerender(<ProcessFormDialog open={false} onOpenChange={close} process={existing} />);
    rerender(<ProcessFormDialog open onOpenChange={close} process={existing} />);
    expect(await screen.findByText("Resultado do envio incerto")).toBeVisible();
    rerender(
      <ProcessFormDialog
        open={false}
        onOpenChange={close}
        process={existing}
        reconciliationVersion={1}
      />,
    );
    rerender(
      <ProcessFormDialog open onOpenChange={close} process={existing} reconciliationVersion={1} />,
    );
    expect(await screen.findByRole("button", { name: "Salvar processo" })).toBeEnabled();
  });
});
