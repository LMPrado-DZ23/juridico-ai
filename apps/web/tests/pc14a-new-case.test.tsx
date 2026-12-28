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
    render(<NewCaseDialog open onOpenChange={vi.fn()} onReviewList={async () => "complete"} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Rascunho" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("evitar duplicidade");
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeDisabled();
    expect(screen.getByLabelText("Título do caso")).toHaveValue("Rascunho");
    fireEvent.click(screen.getByRole("button", { name: "Atualizar e conferir a lista" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Conferi a lista e posso tentar novamente" }),
      ).toBeEnabled(),
    );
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
    expect(title).toHaveAttribute("aria-describedby", "case-title-error");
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

  it("atualiza a lista antes de fechar sem liberar um novo envio", async () => {
    const close = vi.fn();
    const review = vi.fn().mockResolvedValue("partial");
    mocks.mutate.mockRejectedValue(new Error("Falha de rede"));
    render(<NewCaseDialog open onOpenChange={close} onReviewList={review} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Caso" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    await screen.findByText(/Não foi possível confirmar o cadastro/);
    fireEvent.click(screen.getByRole("button", { name: "Atualizar e conferir a lista" }));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    expect(review).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Salvar caso" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("lista pode estar incompleta");
  });

  it("mantém erro geral separado da validação do título", async () => {
    mocks.mutate.mockRejectedValue(new ApiClientError("forbidden", "Sem permissão"));
    render(<NewCaseDialog open onOpenChange={vi.fn()} />);
    const title = screen.getByLabelText("Título do caso");
    fireEvent.change(title, { target: { value: "Caso" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    await screen.findByRole("alert");
    expect(title).not.toHaveAttribute("aria-describedby");
    fireEvent.change(title, { target: { value: "Outro título" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível cadastrar");
  });

  it("não libera confirmação durante a consulta e permite encerrar o rascunho", async () => {
    let finish!: (value: "partial") => void;
    const review = vi.fn(
      () =>
        new Promise<"partial">((resolve) => {
          finish = resolve;
        }),
    );
    const close = vi.fn();
    mocks.mutate.mockRejectedValue(new Error("Falha de rede"));
    const { rerender } = render(<NewCaseDialog open onOpenChange={close} onReviewList={review} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Caso" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    await screen.findByText(/Não foi possível confirmar o cadastro/);
    fireEvent.click(screen.getByRole("button", { name: "Atualizar e conferir a lista" }));
    expect(
      screen.getByRole("button", { name: "Conferi a lista e posso tentar novamente" }),
    ).toBeDisabled();
    finish("partial");
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    rerender(<NewCaseDialog open onOpenChange={close} onReviewList={review} />);
    fireEvent.click(screen.getByRole("button", { name: "Caso já criado, encerrar rascunho" }));
    expect(close).toHaveBeenCalledTimes(2);
    expect(mocks.mutate).toHaveBeenCalledOnce();
  });

  it("invalida a consulta anterior quando a atualização falha", async () => {
    const review = vi.fn().mockResolvedValueOnce("complete").mockResolvedValueOnce("failed");
    mocks.mutate.mockRejectedValue(new Error("Falha de rede"));
    render(<NewCaseDialog open onOpenChange={vi.fn()} onReviewList={review} />);
    fireEvent.change(screen.getByLabelText("Título do caso"), { target: { value: "Caso" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar caso" }));
    await screen.findByText(/Não foi possível confirmar o cadastro/);
    fireEvent.click(screen.getByRole("button", { name: "Atualizar e conferir a lista" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Conferi a lista e posso tentar novamente" }),
      ).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Atualizar e conferir a lista" }));
    await screen.findByText(/Não foi possível atualizar a lista/);
    expect(
      screen.getByRole("button", { name: "Conferi a lista e posso tentar novamente" }),
    ).toBeDisabled();
  });
});
