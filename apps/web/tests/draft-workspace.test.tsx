import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DraftWorkspacePageSchema, DraftWorkspaceVersionsPageSchema } from "@dz23/contracts";
import { DraftWorkspace } from "@/modules/legal-documents/components/DraftWorkspace";
import { ApiClientError } from "@/services/api-client";
import type { draftWorkspaceService } from "@/modules/legal-documents/services/draftWorkspaceService";

const item = {
  company_id: "empresa-a",
  id: "minuta-a",
  title: "Contestação",
  category: "Cível",
  version: 2,
  status: "rascunho",
};
const version = {
  company_id: "empresa-a",
  draft_id: "minuta-a",
  version: 2,
  content: "Texto autorizado",
  references: [],
};
function setup(paginated = false, twoDrafts = false) {
  const service = {
    list: vi.fn(async () => ({
      company_id: "empresa-a",
      items: twoDrafts ? [item, { ...item, id: "minuta-b", title: "Outra minuta" }] : [item],
      next_cursor: paginated ? "proxima" : null,
    })),
    versions: vi.fn(async () => ({
      company_id: "empresa-a",
      draft_id: "minuta-a",
      current_version: 2,
      items: [version],
      next_cursor: null,
    })),
    create: vi.fn(async (..._args: Parameters<typeof draftWorkspaceService.create>) => item),
    save: vi.fn(async (..._args: Parameters<typeof draftWorkspaceService.save>) => ({
      ...version,
      version: 3,
    })),
  };
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <DraftWorkspace
        userId="usuario-a"
        companyId="empresa-a"
        canCreate
        canEdit
        service={service as unknown as typeof draftWorkspaceService}
      />
    </QueryClientProvider>,
  );
  return Object.assign(service, { client });
}
afterEach(cleanup);
describe("área proposta de minutas", () => {
  it("recusa respostas de outra empresa ou minuta", () => {
    expect(
      DraftWorkspacePageSchema.safeParse({
        company_id: "empresa-b",
        items: [item],
        next_cursor: null,
      }).success,
    ).toBe(false);
    expect(
      DraftWorkspaceVersionsPageSchema.safeParse({
        company_id: "empresa-a",
        draft_id: "minuta-b",
        current_version: 2,
        items: [version],
        next_cursor: null,
      }).success,
    ).toBe(false);
  });
  it("abre a versão e repete a mesma chave após falha de salvamento", async () => {
    const service = setup();
    service.save.mockRejectedValueOnce(new Error("falha"));
    fireEvent.click(await screen.findByRole("button", { name: /Contestação/ }));
    const editor = await screen.findByLabelText("Texto da minuta");
    fireEvent.change(editor, { target: { value: "Texto revisado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova versão" }));
    const retry = await screen.findByRole("button", { name: "Repetir mesma operação" });
    fireEvent.click(retry);
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(2));
    expect(service.save.mock.calls[0]?.slice(1)).toEqual(service.save.mock.calls[1]?.slice(1));
    expect(service.save.mock.calls[0]?.[0]).toMatchObject({
      userId: "usuario-a",
      companyId: "empresa-a",
    });
    expect(service.save.mock.calls[1]?.[0]).toMatchObject({
      userId: "usuario-a",
      companyId: "empresa-a",
    });
    expect(service.save.mock.calls[0]?.[1]).toBe("minuta-a");
  });
  it("cria apenas com campos preenchidos e mantém a chave na repetição", async () => {
    const service = setup();
    service.create.mockRejectedValueOnce(new Error("falha"));
    fireEvent.click(screen.getByRole("button", { name: "Nova minuta" }));
    expect(screen.getByRole("button", { name: "Criar minuta" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Nova" } });
    fireEvent.change(screen.getByLabelText("Categoria"), { target: { value: "Cível" } });
    fireEvent.change(screen.getByLabelText("Texto inicial"), { target: { value: "Texto" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar minuta" }));
    fireEvent.click(await screen.findByRole("button", { name: "Repetir mesma operação" }));
    await waitFor(() => expect(service.create).toHaveBeenCalledTimes(2));
    expect(service.create.mock.calls[0]?.slice(1)).toEqual(service.create.mock.calls[1]?.slice(1));
  });

  it("preserva a edição ao paginar e selecionar a minuta atual", async () => {
    setup(true);
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const select = await screen.findByRole("button", { name: /Contestação/ });
    fireEvent.click(select);
    const editor = await screen.findByLabelText("Texto da minuta");
    expect(screen.getByRole("heading", { name: "Versões da minuta" })).toHaveFocus();
    fireEvent.change(editor, { target: { value: "Alteração local" } });
    fireEvent.click(select);
    fireEvent.click(screen.getByRole("button", { name: "Versão 2" }));
    expect(confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(confirm).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Alteração local");
    const unload = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(unload);
    expect(unload.defaultPrevented).toBe(true);
    confirm.mockRestore();
  });
  it("usa a versão vigente informada pelo serviço para edição", async () => {
    const service = setup();
    service.versions.mockResolvedValue({
      company_id: "empresa-a",
      draft_id: "minuta-a",
      current_version: 3,
      items: [version],
      next_cursor: null,
    });
    fireEvent.click(await screen.findByRole("button", { name: /Contestação/ }));
    expect(await screen.findByLabelText("Texto da minuta")).toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: "Salvar nova versão" })).toBeNull();
  });

  it("ignora consulta de conflito ao trocar de minuta", async () => {
    const service = setup(false, true);
    let finish!: (value: Awaited<ReturnType<typeof service.versions>>) => void;
    const delayed = new Promise<Awaited<ReturnType<typeof service.versions>>>((resolve) => {
      finish = resolve;
    });
    service.versions
      .mockResolvedValueOnce({
        company_id: "empresa-a",
        draft_id: "minuta-a",
        current_version: 2,
        items: [version],
        next_cursor: null,
      })
      .mockReturnValueOnce(delayed)
      .mockResolvedValueOnce({
        company_id: "empresa-a",
        draft_id: "minuta-b",
        current_version: 2,
        items: [{ ...version, draft_id: "minuta-b", content: "Texto B" }],
        next_cursor: null,
      });
    service.save.mockRejectedValueOnce(new ApiClientError("conflict", "Conflito", 409));
    fireEvent.click(await screen.findByRole("button", { name: /Contesta/ }));
    fireEvent.change(await screen.findByLabelText("Texto da minuta"), {
      target: { value: "Texto A local" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova vers\u00e3o" }));
    fireEvent.click(await screen.findByRole("button", { name: "Consultar vers\u00e3o atual" }));
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: /Outra minuta/ }));
    const editor = await screen.findByLabelText("Texto da minuta");
    fireEvent.change(editor, { target: { value: "Texto B local" } });
    finish({
      company_id: "empresa-a",
      draft_id: "minuta-a",
      current_version: 3,
      items: [{ ...version, version: 3 }],
      next_cursor: null,
    });
    await waitFor(() => expect(editor).toHaveValue("Texto B local"));
    expect(confirm).toHaveBeenCalledTimes(1);
    confirm.mockRestore();
  });
  it("mostra a versao confirmada enquanto a consulta ainda retorna a anterior", async () => {
    const service = setup();
    service.save.mockResolvedValueOnce({ ...version, version: 3, content: "Texto confirmado" });
    fireEvent.click(await screen.findByRole("button", { name: /Contesta/ }));
    fireEvent.change(await screen.findByLabelText("Texto da minuta"), {
      target: { value: "Texto confirmado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova vers\u00e3o" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Texto confirmado"),
    );
    expect(screen.getByLabelText("Texto da minuta")).toHaveAttribute("readonly");
  });
  it("descarta a versao fixada ao trocar de minuta", async () => {
    const service = setup(false, true);
    service.versions
      .mockResolvedValueOnce({
        company_id: "empresa-a",
        draft_id: "minuta-a",
        current_version: 2,
        items: [version],
        next_cursor: null,
      })
      .mockResolvedValueOnce({
        company_id: "empresa-a",
        draft_id: "minuta-b",
        current_version: 2,
        items: [{ ...version, draft_id: "minuta-b", content: "Texto B" }],
        next_cursor: null,
      });
    fireEvent.click(await screen.findByRole("button", { name: /Contesta/ }));
    fireEvent.change(await screen.findByLabelText("Texto da minuta"), {
      target: { value: "Texto A local" },
    });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: /Outra minuta/ }));
    await waitFor(() => expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Texto B"));
    expect(confirm).toHaveBeenCalled();
    confirm.mockRestore();
  });
  it("mantem a operacao incerta bloqueada para nova chave", async () => {
    const service = setup();
    service.save.mockRejectedValueOnce(new Error("falha"));
    fireEvent.click(await screen.findByRole("button", { name: /Contesta/ }));
    const editor = await screen.findByLabelText("Texto da minuta");
    fireEvent.change(editor, { target: { value: "Texto local" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova vers\u00e3o" }));
    const retry = await screen.findByRole("button", { name: "Repetir mesma opera\u00e7\u00e3o" });
    expect(editor).toHaveValue("Texto local");
    expect(screen.queryByRole("button", { name: "Salvar nova vers\u00e3o" })).toBeNull();
    fireEvent.click(retry);
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(2));
    expect(service.save.mock.calls[0]?.slice(1)).toEqual(service.save.mock.calls[1]?.slice(1));
  });
  it("preserva texto em falha e alteracao remota de versoes", async () => {
    const service = setup();
    fireEvent.click(await screen.findByRole("button", { name: /Contesta/ }));
    const editor = await screen.findByLabelText("Texto da minuta");
    fireEvent.change(editor, { target: { value: "Texto local" } });
    service.versions.mockRejectedValueOnce(new Error("falha"));
    await service.client.invalidateQueries({ queryKey: ["draft-workspace"] });
    expect(await screen.findByText(/O texto local foi preservado/)).toBeInTheDocument();
    expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Texto local");
    service.versions.mockResolvedValue({
      company_id: "empresa-a",
      draft_id: "minuta-a",
      current_version: 3,
      items: [{ ...version, version: 3, content: "Texto remoto" }],
      next_cursor: null,
    });
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText(/A vers\u00e3o remota mudou/)).toBeInTheDocument();
    expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Texto local");
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Consultar vers\u00e3o atual" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Texto da minuta")).toHaveValue("Texto remoto"),
    );
    confirm.mockRestore();
  });

  it("mantém o texto e permite corrigir após conflito confirmado", async () => {
    const service = setup();
    service.save.mockRejectedValueOnce(new ApiClientError("conflict", "Conflito", 409));
    fireEvent.click(await screen.findByRole("button", { name: /Contestação/ }));
    const editor = await screen.findByLabelText("Texto da minuta");
    fireEvent.change(editor, { target: { value: "Texto local" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nova versão" }));
    expect(await screen.findByText(/A versão mudou/)).toBeInTheDocument();
    expect(editor).toHaveValue("Texto local");
    expect(editor).not.toHaveAttribute("readonly");
    expect(screen.queryByRole("button", { name: "Repetir mesma operação" })).toBeNull();
  });
});

it("compara somente versões retornadas para a minuta selecionada", async () => {
  const service = setup();
  service.versions.mockResolvedValue({
    company_id: "empresa-a",
    draft_id: "minuta-a",
    current_version: 2,
    items: [version, { ...version, version: 1, content: "Texto anterior" }],
    next_cursor: null,
  });
  fireEvent.click(await screen.findByRole("button", { name: /Contestação/ }));
  const selector = await screen.findByLabelText("Comparar a versão aberta com");
  fireEvent.change(selector, { target: { value: "1" } });
  expect(await screen.findByRole("heading", { name: "Comparar versões" })).toBeVisible();
  expect(screen.getByText("Texto anterior")).toBeVisible();
  expect(screen.getByLabelText("Comparação de versões").querySelector("ins")).toHaveTextContent(
    "Texto autorizado",
  );
  fireEvent.change(selector, { target: { value: "" } });
  expect(screen.queryByRole("heading", { name: "Comparar versões" })).toBeNull();
});
