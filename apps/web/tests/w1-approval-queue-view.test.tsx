import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createHash, webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApprovalQueueReadSchema,
  approvalQueueForCompanySchema,
  canonicalizeApprovalV1,
  verifyApprovalV1,
} from "@dz23/contracts";
import { ApprovalQueueView } from "@/modules/legal-documents/components/ApprovalQueueView";
import { ApiClientError, apiRequest, type ApiErrorKind } from "@/services/api-client";
import { logoutLegacySession } from "@/services/auth/legacy-logout";

vi.mock("@/services/auth/legacy-logout", () => ({ logoutLegacySession: vi.fn() }));

vi.mock("@/services/api-client", () => ({
  apiRequest: vi.fn(),
  ApiClientError: class extends Error {
    constructor(public kind: string) {
      super(kind);
    }
  },
}));

const request = vi.mocked(apiRequest);
const canonicalPayload = {
  contrato: "aprovacao-canonica-v1" as const,
  company_id: "empresa-teste",
  minuta_id: "minuta-teste",
  versao: 3,
  texto: "Texto da versão três",
  vinculos_citacao: [
    {
      citacao: "Artigo de teste",
      fonte: "Fonte de teste",
      pagina: 2,
      versao_fonte: "1",
      estado: "CONFIRMADA" as const,
    },
  ],
  decisao_humana: {
    advogado_oab: "OAB-SINTETICA",
    teses_descartadas: ["tese-b", "tese-a"],
    instrucao: "Revisar",
    alcada_max_centavos: 100,
    politica_alcada_versao: "p1",
    evento_mfa_id: "mfa-teste",
    timestamp: "2026-01-01T00:00:00.000Z",
  },
};
const hash = createHash("sha256").update(canonicalizeApprovalV1(canonicalPayload)).digest("hex");
const item = {
  minuta_id: "minuta-teste",
  titulo: "Parecer de teste",
  versao_exata: 3,
  hash_canonico: hash,
  vinculos_citacao: [{ citacao: "Artigo de teste", fonte: "Fonte de teste", pagina: 2 }],
};
const queue = { company_id: "empresa-teste", items: [item] };
const props = { userId: "usuario-teste", companyId: queue.company_id };
let online: boolean;

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  online = true;
  vi.spyOn(window.navigator, "onLine", "get").mockImplementation(() => online);
  request.mockReset();
  vi.mocked(logoutLegacySession).mockReset();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("contrato de leitura da fila", () => {
  it("normaliza Unicode e ordena teses sem perder campos semânticos", async () => {
    const equivalent = {
      ...canonicalPayload,
      texto: canonicalPayload.texto.normalize("NFD"),
      decisao_humana: {
        ...canonicalPayload.decisao_humana,
        teses_descartadas: ["tese-a", "tese-b"],
      },
    };
    expect(canonicalizeApprovalV1(equivalent)).toBe(canonicalizeApprovalV1(canonicalPayload));
    const expected = { companyId: props.companyId, minutaId: item.minuta_id, versao: 3, hash };
    await expect(verifyApprovalV1(equivalent, expected)).resolves.toMatchObject({ versao: 3 });
    await expect(
      verifyApprovalV1(canonicalPayload, { ...expected, companyId: "outra" }),
    ).rejects.toThrow();
    await expect(
      verifyApprovalV1(
        {
          ...canonicalPayload,
          decisao_humana: { ...canonicalPayload.decisao_humana, hash_trilha: "derivado" },
        },
        expected,
      ),
    ).rejects.toThrow();
    await expect(
      verifyApprovalV1(
        {
          ...canonicalPayload,
          decisao_humana: {
            ...canonicalPayload.decisao_humana,
            timestamp: "2026-02-30T00:00:00.000Z",
          },
        },
        expected,
      ),
    ).rejects.toThrow();
  });

  it("aceita envelope completo da empresa autenticada", () => {
    expect(approvalQueueForCompanySchema(props.companyId).safeParse(queue).success).toBe(true);
    expect(ApprovalQueueReadSchema.safeParse({ ...queue, items: [] }).success).toBe(true);
  });

  it.each([
    [item],
    { items: [item] },
    { ...queue, company_id: "" },
    { ...queue, items: [{ ...item, versao_exata: undefined }] },
    { ...queue, items: [{ ...item, hash_canonico: undefined }] },
    { ...queue, items: [{ ...item, hash_canonico: "  " }] },
    { ...queue, items: [{ ...item, hash_canonico: "x" }] },
    { ...queue, items: [{ ...item, company_id: "outra-empresa" }] },
    { ...queue, items: [item, item] },
  ])("recusa resposta incompleta ou inconsistente %#", (response) => {
    expect(ApprovalQueueReadSchema.safeParse(response).success).toBe(false);
  });

  it("recusa envelope de outra empresa, inclusive quando vazio", () => {
    const schema = approvalQueueForCompanySchema(props.companyId);
    expect(schema.safeParse({ ...queue, company_id: "outra-empresa" }).success).toBe(false);
    expect(schema.safeParse({ company_id: "outra-empresa", items: [] }).success).toBe(false);
  });
});

describe("fila de aprovação FE-10-08", () => {
  it.each(["unauthorized", "forbidden"] as const)("trata %s ao abrir versão", async (kind) => {
    request.mockResolvedValueOnce(queue).mockRejectedValueOnce(new ApiClientError(kind, kind));
    render(<ApprovalQueueView {...props} />);
    fireEvent.click(await screen.findByRole("button", { name: "Abrir versão exata" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      kind === "unauthorized" ? "sessão expirou" : "não tem permissão",
    );
    expect(screen.queryByText(canonicalPayload.texto)).not.toBeInTheDocument();
  });

  it("cancela a leitura ao fechar e ignora resposta tardia", async () => {
    let finish!: (value: unknown) => void;
    request.mockResolvedValueOnce(queue).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(<ApprovalQueueView {...props} />);
    fireEvent.click(await screen.findByRole("button", { name: "Abrir versão exata" }));
    const signal = request.mock.calls[1]?.[1]?.signal;
    fireEvent.click(screen.getByRole("button", { name: "Fechar versão" }));
    expect(signal?.aborted).toBe(true);
    finish([{ canonical_payload: canonicalPayload }]);
    await waitFor(() => expect(screen.queryByText(canonicalPayload.texto)).not.toBeInTheDocument());
  });
  it("abre sob demanda somente a versão exata da minuta autenticada", async () => {
    request.mockImplementation(async (path, options) => {
      const payload = path.endsWith("/versoes")
        ? [
            { canonical_payload: { ...canonicalPayload, versao: 4, texto: "Versão posterior" } },
            { canonical_payload: canonicalPayload },
          ]
        : queue;
      return options.schema.parse(payload);
    });
    render(<ApprovalQueueView {...props} />);
    const button = await screen.findByRole("button", { name: "Abrir versão exata" });
    expect(request).toHaveBeenCalledTimes(1);
    fireEvent.click(button);
    expect(await screen.findByText("Texto da versão três")).toBeInTheDocument();
    expect(screen.queryByText("Versão posterior")).not.toBeInTheDocument();
    expect(request.mock.calls[1]?.[0]).toBe("/api/v1/minutas/minuta-teste/versoes");
    expect(request.mock.calls[1]?.[1]).toMatchObject({
      sensitive: true,
      expectedUserId: props.userId,
    });
    fireEvent.click(screen.getByRole("button", { name: "Fechar versão" }));
    expect(screen.queryByText("Texto da versão três")).not.toBeInTheDocument();
  });

  it.each([
    [{ canonical_payload: { ...canonicalPayload, minuta_id: "outra-minuta" } }],
    [{ canonical_payload: { ...canonicalPayload, versao: 4 } }],
    [{ canonical_payload: canonicalPayload }, { canonical_payload: canonicalPayload }],
    [{ id: "v3", draft_id: item.minuta_id, version: 3, content: canonicalPayload.texto }],
    [{ canonical_payload: { ...canonicalPayload, company_id: "outra-empresa" } }],
    [{ canonical_payload: { ...canonicalPayload, texto: "Conteúdo adulterado" } }],
    [
      {
        canonical_payload: {
          ...canonicalPayload,
          vinculos_citacao: [{ ...canonicalPayload.vinculos_citacao[0], estado: "REVOGADA" }],
        },
      },
    ],
    [
      {
        canonical_payload: {
          ...canonicalPayload,
          decisao_humana: { ...canonicalPayload.decisao_humana, instrucao: "Alterada" },
        },
      },
    ],
  ])("recusa versões divergentes ou duplicadas %#", async (...versions) => {
    request.mockImplementation(async (path, options) =>
      options.schema.parse(path.endsWith("/versoes") ? versions : queue),
    );
    render(<ApprovalQueueView {...props} />);
    fireEvent.click(await screen.findByRole("button", { name: "Abrir versão exata" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível validar");
    expect(screen.queryByText("Conteúdo indevido")).not.toBeInTheDocument();
  });
  it("encerra a sessão local por ação explícita antes de oferecer novo login", async () => {
    vi.mocked(logoutLegacySession).mockReturnValue(new Promise(() => {}));
    request.mockRejectedValue(new ApiClientError("unauthorized", "sessão"));
    render(<ApprovalQueueView {...props} />);
    const button = await screen.findByRole("button", {
      name: "Encerrar sessão local e entrar novamente",
    });
    expect(logoutLegacySession).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(logoutLegacySession).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(button);
    expect(logoutLegacySession).toHaveBeenCalledOnce();
  });
  it("consulta sem enviar empresa e distingue títulos iguais pelo identificador", async () => {
    request.mockResolvedValue({ ...queue, items: [item, { ...item, minuta_id: "outra-minuta" }] });
    render(<ApprovalQueueView {...props} />);
    expect(await screen.findAllByRole("heading", { name: item.titulo })).toHaveLength(2);
    expect(screen.getByText(/Identificador da minuta · outra-minuta/)).toBeInTheDocument();
    expect(screen.getAllByText(item.hash_canonico)[0]).toHaveClass("break-all");
    const [path, options] = request.mock.calls[0]!;
    expect(path).toBe("/api/v1/aprovacoes/fila");
    expect(options).toEqual({
      method: "GET",
      sensitive: true,
      expectedUserId: props.userId,
      schema: expect.any(Object),
      signal: expect.any(AbortSignal),
    });
    expect(options.schema.safeParse({ ...queue, company_id: "outra-empresa" }).success).toBe(false);
  });

  it("recusa dados divergentes antes de exibir", async () => {
    request.mockImplementation(async (_path, options) => {
      const result = options.schema.safeParse({ ...queue, company_id: "outra-empresa" });
      if (!result.success) throw new ApiClientError("invalid_response", "contrato");
      return result.data;
    });
    render(<ApprovalQueueView {...props} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("não corresponde ao contrato");
    expect(screen.queryByText(item.titulo)).not.toBeInTheDocument();
  });

  it("mostra fila vazia", async () => {
    request.mockResolvedValue({ ...queue, items: [] });
    render(<ApprovalQueueView {...props} />);
    expect(await screen.findByText("Nenhuma minuta aguardando aprovação.")).toBeInTheDocument();
  });

  it.each([
    ["unauthorized", "sessão expirou"],
    ["forbidden", "não tem permissão"],
    ["offline", "Sem conexão"],
    ["invalid_response", "não corresponde ao contrato"],
    ["server", "indisponível"],
  ])("distingue %s", async (kind, message) => {
    request.mockRejectedValue(new ApiClientError(kind as ApiErrorKind, kind));
    render(<ApprovalQueueView {...props} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });

  it("não consulta offline e retoma ao reconectar", async () => {
    online = false;
    request.mockResolvedValue({ ...queue, items: [] });
    render(<ApprovalQueueView {...props} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Sem conexão");
    expect(request).not.toHaveBeenCalled();
    online = true;
    fireEvent(window, new Event("online"));
    expect(await screen.findByText("Nenhuma minuta aguardando aprovação.")).toBeInTheDocument();
  });

  it("cancela a consulta anterior ao trocar empresa e ignora resposta tardia", async () => {
    let resolveOld!: (value: unknown) => void;
    request.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
    );
    request.mockResolvedValueOnce({ company_id: "outra-empresa", items: [] });
    const view = render(<ApprovalQueueView {...props} />);
    const signal = request.mock.calls[0]?.[1]?.signal;
    view.rerender(<ApprovalQueueView {...props} companyId="outra-empresa" />);
    expect(signal?.aborted).toBe(true);
    await screen.findByText("Nenhuma minuta aguardando aprovação.");
    resolveOld(queue);
    await waitFor(() => expect(screen.queryByText(item.titulo)).not.toBeInTheDocument());
  });

  it("não consulta sem identidade e devolve foco ao título ao repetir", async () => {
    const view = render(<ApprovalQueueView {...props} userId="" />);
    expect(request).not.toHaveBeenCalled();
    request.mockRejectedValueOnce(new Error("falha"));
    request.mockResolvedValueOnce({ ...queue, items: [] });
    view.rerender(<ApprovalQueueView {...props} />);
    fireEvent.click(await screen.findByRole("button", { name: "Tentar novamente" }));
    expect(screen.getByRole("heading", { name: "Fila de aprovação" })).toHaveFocus();
    expect(await screen.findByText("Nenhuma minuta aguardando aprovação.")).toBeInTheDocument();
  });

  it("mantém estrutura e impede consulta com identidade em branco", () => {
    render(<ApprovalQueueView userId="   " companyId={props.companyId} />);
    expect(request).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Fila de aprovação" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("identificar a sessão e a empresa");
    expect(screen.getByRole("button", { name: /encerrar sessão local/i })).toBeInTheDocument();
  });

  it.each([
    { userId: " usuario-teste", companyId: props.companyId },
    { userId: props.userId, companyId: "empresa-teste " },
    { userId: props.userId, companyId: "   " },
  ])("recusa identificadores com espaços %#", (identity) => {
    render(<ApprovalQueueView {...identity} />);
    expect(request).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("identificar a sessão e a empresa");
  });

  it("impede logout repetido quando a identidade está ausente", () => {
    vi.mocked(logoutLegacySession).mockReturnValue(new Promise(() => {}));
    render(<ApprovalQueueView userId="" companyId={props.companyId} />);
    const button = screen.getByRole("button", { name: /encerrar sessão local/i });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(logoutLegacySession).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveTextContent("Encerrando sessão local");
  });

  it("preserva a região de status durante o carregamento da fila vazia", async () => {
    let finish!: (value: unknown) => void;
    request.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(<ApprovalQueueView {...props} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Carregando");
    finish({ ...queue, items: [] });
    await waitFor(() => expect(status).toHaveTextContent("Nenhuma minuta"));
    expect(screen.getByRole("status")).toBe(status);
  });
});

it("oferece entrada novamente quando a sessao expira", async () => {
  request.mockRejectedValue(new ApiClientError("unauthorized", "sessao"));
  render(<ApprovalQueueView {...props} />);
  expect(
    await screen.findByRole("button", { name: "Encerrar sessão local e entrar novamente" }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Tentar novamente" })).not.toBeInTheDocument();
});
