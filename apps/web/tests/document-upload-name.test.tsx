// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ upload: vi.fn() }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: { id: "usuario" }, profile: { company_id: "empresa" } }),
}));
vi.mock("@/modules/legal-process/hooks/use-process", () => ({
  useProcesses: () => ({ data: [{ id: "caso-1", title: "Caso de teste" }] }),
}));
vi.mock("@/modules/documents/services/multipart-upload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/documents/services/multipart-upload")>()),
  uploadDocumentWithProgress: state.upload,
}));
vi.mock("@/components/ui/select", () => ({
  Select: ({
    children,
    onValueChange,
  }: {
    children: React.ReactNode;
    onValueChange: (v: string) => void;
  }) => (
    <div
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) onValueChange(event.target.value);
      }}
    >
      {children}
    </div>
  ),
  SelectTrigger: ({ id }: { id: string }) => (
    <select id={id} aria-label="Processo vinculado" defaultValue="">
      <option value="">Selecione</option>
      <option value="caso-1">Caso de teste</option>
    </select>
  ),
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: () => null,
}));

import { DocumentUploadDialog } from "@/modules/documents/components/DocumentUploadDialog";

beforeEach(() => {
  state.upload.mockReset().mockResolvedValue({ documentId: "doc-1", serverSha256: null });
});
afterEach(cleanup);

function renderForm() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <DocumentUploadDialog open onOpenChange={vi.fn()} />
    </QueryClientProvider>,
  );
  const file = new File(["imagem sintética"], "autos.png", { type: "image/png" });
  fireEvent.change(document.getElementById("document-file")!, { target: { files: [file] } });
  const name = screen.getByLabelText("Nome do Documento");
  const form = name.closest("form")!;
  return { name, form };
}

it.each(["Autos do processo", "Autos.exe", "png", ".png"])(
  "rejeita nome sem extensão permitida: %s",
  (value) => {
    const { name, form } = renderForm();
    fireEvent.change(name, { target: { value } });
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById("document-name-error")).toHaveAttribute("role", "alert");
    expect(document.getElementById("document-name-error")).toHaveTextContent("extensão permitida");
    fireEvent.submit(form);
    expect(state.upload).not.toHaveBeenCalled();
  },
);

it.each(["autos.png", "Autos do processo.PNG"])(
  "aceita nome com extensão permitida: %s",
  async (value) => {
    const { name, form } = renderForm();
    fireEvent.change(name, { target: { value } });
    expect(name).toHaveAttribute("aria-invalid", "false");
    expect(document.getElementById("document-name-error")).toBeNull();
    fireEvent.change(screen.getByLabelText("Processo vinculado"), { target: { value: "caso-1" } });
    fireEvent.submit(form);
    await waitFor(() => expect(state.upload).toHaveBeenCalledOnce());
    expect(state.upload.mock.calls[0]?.[0]).toMatchObject({ name: value, process_id: "caso-1" });
  },
);

it.each(["Enter", " "])("remover pelo teclado não abre o seletor: %s", (key) => {
  renderForm();
  const input = document.getElementById("document-file")!;
  const openPicker = vi.spyOn(input, "click");
  const remove = screen.getByRole("button", { name: "Remover arquivo selecionado" });
  expect(remove.tagName).toBe("BUTTON");
  expect(remove.parentElement).not.toBe(
    screen.getByRole("button", { name: "Alterar arquivo selecionado" }),
  );
  remove.focus();
  fireEvent.keyDown(remove, { key });
  fireEvent.keyUp(remove, { key });
  expect(openPicker).not.toHaveBeenCalled();
  // O jsdom não sintetiza o click de ativação nativa do botão.
  fireEvent.click(remove);
  expect(screen.queryByRole("button", { name: "Remover arquivo selecionado" })).toBeNull();
  expect(screen.getByRole("button", { name: "Selecionar arquivo" })).toHaveFocus();
  expect(openPicker).not.toHaveBeenCalled();
});

it("ignora a conclusão antiga após fechar e reabrir outro envio", async () => {
  let rejectOld!: (error: Error) => void;
  let finishNew!: (value: { documentId: string; serverSha256: null }) => void;
  state.upload
    .mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectOld = reject;
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishNew = resolve;
        }),
    );
  function Host() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <button onClick={() => setOpen(true)}>Reabrir</button>
        <DocumentUploadDialog open={open} onOpenChange={setOpen} />
      </>
    );
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Host />
    </QueryClientProvider>,
  );
  function fillAndSubmit() {
    const file = new File(["imagem"], "autos.png", { type: "image/png" });
    fireEvent.change(document.getElementById("document-file")!, { target: { files: [file] } });
    fireEvent.change(screen.getByLabelText("Processo vinculado"), { target: { value: "caso-1" } });
    fireEvent.submit(screen.getByLabelText("Nome do Documento").closest("form")!);
  }
  fillAndSubmit();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar e fechar" }));
  fireEvent.click(screen.getByRole("button", { name: "Reabrir" }));
  fillAndSubmit();
  expect(state.upload).toHaveBeenCalledTimes(2);
  await act(async () => {
    rejectOld(new Error("envio anterior cancelado"));
  });
  expect(screen.getByRole("button", { name: "Enviando..." })).toBeDisabled();
  expect(screen.queryByText("envio anterior cancelado")).toBeNull();
  await act(async () => {
    finishNew({ documentId: "novo", serverSha256: null });
  });
  await waitFor(() => expect(screen.getByText("Arquivo registrado")).toBeTruthy());
});

it("invalida o cache do envio concluído tardiamente sem alterar o envio seguinte", async () => {
  let finishOld!: (value: { documentId: string; serverSha256: null }) => void;
  let finishNew!: (value: { documentId: string; serverSha256: null }) => void;
  state.upload
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishOld = resolve;
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishNew = resolve;
        }),
    );
  const client = new QueryClient();
  const documents = ["documents", "usuario", "empresa"];
  const inventory = ["inventario", "usuario", "empresa", "caso-1"];
  const otherInventory = ["inventario", "usuario", "outra-empresa", "caso-1"];
  for (const key of [documents, inventory, otherInventory]) client.setQueryData(key, []);
  function Host() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <button onClick={() => setOpen(true)}>Reabrir</button>
        <DocumentUploadDialog open={open} onOpenChange={setOpen} />
      </>
    );
  }
  render(
    <QueryClientProvider client={client}>
      <Host />
    </QueryClientProvider>,
  );
  function fillAndSubmit() {
    const file = new File(["imagem"], "autos.png", { type: "image/png" });
    fireEvent.change(document.getElementById("document-file")!, { target: { files: [file] } });
    fireEvent.change(screen.getByLabelText("Processo vinculado"), { target: { value: "caso-1" } });
    fireEvent.submit(screen.getByLabelText("Nome do Documento").closest("form")!);
  }
  fillAndSubmit();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar e fechar" }));
  fireEvent.click(screen.getByRole("button", { name: "Reabrir" }));
  fillAndSubmit();
  expect(state.upload).toHaveBeenCalledTimes(2);
  await act(async () => {
    finishOld({ documentId: "antigo", serverSha256: null });
  });
  expect(client.getQueryState(documents)?.isInvalidated).toBe(true);
  expect(client.getQueryState(inventory)?.isInvalidated).toBe(true);
  expect(client.getQueryState(otherInventory)?.isInvalidated).toBe(false);
  expect(screen.getByRole("button", { name: "Enviando..." })).toBeDisabled();
  expect(screen.queryByText("Arquivo registrado")).toBeNull();
  await act(async () => {
    finishNew({ documentId: "novo", serverSha256: null });
  });
  await waitFor(() => expect(screen.getByText("Arquivo registrado")).toBeTruthy());
});
