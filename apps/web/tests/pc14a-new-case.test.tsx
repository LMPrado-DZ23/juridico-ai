import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NewCaseDialog } from "../src/modules/legal-process/components/NewCaseDialog";
import { ApiClientError } from "@/services/api-client";

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), online: true }));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useCreateProcess: () => ({ mutateAsync: mocks.mutate, isPending: false }),
}));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: () => mocks.online }));

afterEach(() => {
  cleanup();
  mocks.mutate.mockReset();
  mocks.online = true;
});

describe("cadastro acessível de caso", () => {
  it("envia os dados rotulados e fecha após confirmação", async () => {
    const close = vi.fn();
    mocks.mutate.mockResolvedValue({ id: "caso-sintetico" });
    render(<NewCaseDialog open onOpenChange={close} />);
    expect(screen.getByRole("dialog", { name: "Novo caso" })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Título do caso"), {
      target: { value: " Caso de teste " },
    });
    fireEvent.change(screen.getByLabelText("Prioridade"), { target: { value: "high" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(mocks.mutate).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: "Caso de teste", priority: "high", status: "active" }),
    );
  });

  it("preserva o texto em falha de validação e permite corrigir", async () => {
    mocks.mutate.mockRejectedValue(new ApiClientError("validation", "Dados inválidos"));
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível cadastrar");
    expect(screen.getByLabelText("Título do caso")).toHaveValue("Rascunho");
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeEnabled();
  });

  it("bloqueia repetição quando não há confirmação do servidor", async () => {
    mocks.mutate.mockRejectedValue(new Error("Falha de rede"));
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("evitar duplicidade");
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeDisabled();
    expect(screen.getByLabelText("Título do caso")).toHaveValue("Rascunho");
    fireEvent.click(
      screen.getByRole("button", { name: "Conferi a lista e posso tentar novamente" }),
    );
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeEnabled();
    expect(mocks.mutate).toHaveBeenCalledTimes(1);
  });

  it("impede envio offline e pede confirmação antes de descartar", () => {
    mocks.online = false;
    const close = vi.fn();
    render(<NewCaseDialog open onOpenChange={close} />);
    expect(screen.getByRole("status")).toHaveTextContent("Sem conexão");
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continuar preenchendo" }));
    expect(screen.getByLabelText("Título do caso")).toHaveValue("Rascunho");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Descartar dados" }));
    expect(close).toHaveBeenCalledWith(false);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("recusa título composto apenas de espaços", async () => {
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Informe um título");
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("foca a confirmação e recusa envio enquanto o descarte está aberto", () => {
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    const title = screen.getByLabelText("Título do caso");
    fireEvent.change(title, { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("button", { name: "Continuar preenchendo" })).toHaveFocus();
    fireEvent.submit(title.closest("form")!);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("associa o erro ao título e limpa a mensagem ao editar", () => {
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    const title = screen.getByLabelText("Título do caso");
    fireEvent.submit(title.closest("form")!);
    expect(title).toHaveFocus();
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(title).toHaveAttribute("aria-describedby", "case-error");
    fireEvent.change(title, { target: { value: "Caso" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("preserva aviso de cadastro incerto ao tentar fechar", async () => {
    const close = vi.fn();
    mocks.mutate.mockRejectedValue(new Error("Falha de rede"));
    render(<NewCaseDialog open onOpenChange={close} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Caso" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("evitar duplicidade");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(close).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Descartar dados" })).not.toBeInTheDocument();
  });
});
