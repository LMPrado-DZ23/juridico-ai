import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KeyOverviewSchema, KeyMutationSchema, KeyChallengeRequestSchema } from "@dz23/contracts";

const mocks = vi.hoisted(() => ({
  backend: true,
  auth: vi.fn(),
  online: vi.fn(),
  overview: vi.fn(),
  challenge: vi.fn(),
  mutate: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: mocks.online }));
vi.mock("../src/modules/ai/tenant-key/service", () => ({
  get KEY_BACKEND_HOMOLOGADO() {
    return mocks.backend;
  },
  KeyServiceError: class extends Error {
    constructor(readonly kind: string) {
      super("erro sintético");
    }
  },
  tenantKeyService: { overview: mocks.overview, challenge: mocks.challenge, mutate: mocks.mutate },
}));
import { TenantKeyPage } from "../src/modules/ai/tenant-key/TenantKeyPage";
import { KeyServiceError } from "../src/modules/ai/tenant-key/service";

const overview = {
  versao_contrato: 1,
  provedores_permitidos: ["openai"],
  tipos_conta_permitidos: { openai: ["Conta aprovada G3"] },
  chaves: [{ provedor: "openai", ultimos_quatro: "1234" }],
};
let testScope = 0;
function pendingStorageKey() {
  return `tenant-key-pending:usuario-sintetico:empresa-sintetica-${testScope}`;
}
beforeEach(() => {
  testScope += 1;
  mocks.backend = true;
  vi.resetAllMocks();
  mocks.auth.mockReturnValue({
    loading: false,
    isAuthenticated: true,
    user: { id: "usuario-sintetico" },
    hasProfileError: false,
    profile: { company_id: `empresa-sintetica-${testScope}`, role: { name: "admin_empresa" } },
  });
  mocks.online.mockReturnValue(true);
  mocks.overview.mockResolvedValue(overview);
  mocks.challenge.mockResolvedValue({ desafio_id: "desafio-sintetico" });
  mocks.mutate.mockResolvedValue({ status: "CONCLUIDO" });
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("chave própria de IA", () => {
  it("rejeita provedores e chaves duplicados no resumo", () => {
    expect(
      KeyOverviewSchema.safeParse({ ...overview, provedores_permitidos: ["openai", "openai"] })
        .success,
    ).toBe(false);
    expect(
      KeyOverviewSchema.safeParse({
        ...overview,
        chaves: [...overview.chaves, { provedor: "openai", ultimos_quatro: "5678" }],
      }).success,
    ).toBe(false);
    expect(
      KeyOverviewSchema.safeParse({
        ...overview,
        chaves: [
          { provedor: "legado", ultimos_quatro: "1234" },
          { provedor: "legado", ultimos_quatro: "1234" },
        ],
      }).success,
    ).toBe(false);
  });

  it("aceita sufixos ASCII imprimíveis sem espaços e rejeita os demais", () => {
    const key = "segredo-!@##";
    const summary = (suffix: string) => ({
      ...overview,
      chaves: [{ provedor: "openai", ultimos_quatro: suffix }],
    });
    expect(KeyOverviewSchema.safeParse(summary(key.slice(-4))).success).toBe(true);
    expect(KeyOverviewSchema.safeParse(summary("a\u0000bc")).success).toBe(false);
    expect(KeyOverviewSchema.safeParse(summary("abc")).success).toBe(false);
    expect(KeyOverviewSchema.safeParse(summary("abcde")).success).toBe(false);
    const mutation = (chave: string) => ({
      acao: "trocar",
      provedor: "openai",
      desafio_id: "d",
      codigo_mfa: "123456",
      chave,
      aceite_lgpd: {
        tipo_conta: "Conta",
        sem_treinamento: true,
        retencao: true,
        contrato: true,
        transferencia: true,
      },
    });
    expect(KeyMutationSchema.safeParse(mutation(key)).success).toBe(true);
    for (const suffix of ["abc ", "abé#", "ab\u202ec", "ab\u200bc", "ab\n#", "ab😀"]) {
      expect(KeyOverviewSchema.safeParse(summary(suffix)).success).toBe(false);
      expect(KeyMutationSchema.safeParse(mutation("segredo-" + suffix)).success).toBe(false);
    }
  });
  it.each(["cadastrar", "trocar"] as const)("valida limites e controles na ação %s", (acao) => {
    const mutation = (chave: string) => ({
      acao,
      provedor: "openai",
      desafio_id: "d",
      codigo_mfa: "123456",
      chave,
      aceite_lgpd: {
        tipo_conta: "Conta",
        sem_treinamento: true,
        retencao: true,
        contrato: true,
        transferencia: true,
      },
    });
    for (const key of ["abcd!0~Z", "abcdefgh", "é 🔑-!0~Z", "a".repeat(4092) + "!0~Z"]) {
      expect(KeyMutationSchema.safeParse(mutation(key)).success).toBe(true);
    }
    for (const key of [
      "abc!0~Z",
      "a".repeat(4093) + "!0~Z",
      "abcdabc ",
      "abcdabc~\u007f",
      "abcdabcé",
    ]) {
      expect(KeyMutationSchema.safeParse(mutation(key)).success).toBe(false);
    }
    for (const control of ["\u0000", "\r", "\n", "\t", "\u001f", "\u007f", "\u0085", "\u009f"]) {
      for (const key of [control + "abcd1234", "abcd" + control + "1234", "abcd123" + control]) {
        expect(KeyMutationSchema.safeParse(mutation(key)).success).toBe(false);
      }
    }
  });
  it("preserva pendência em memória ao remontar se a gravação no storage falhar", async () => {
    const storageWrite = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Gravação indisponível", "QuotaExceededError");
    });
    mocks.mutate.mockRejectedValue(new Error("conexão interrompida"));
    try {
      const view = render(<TenantKeyPage />);
      fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
      fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
        target: { value: "123456" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
      await screen.findByText(/resultado da operação anterior é incerto/);
      expect(storageWrite).toHaveBeenCalledWith(pendingStorageKey(), "1");
      expect(sessionStorage.getItem(pendingStorageKey())).toBeNull();
      view.unmount();
      render(<TenantKeyPage />);
      await screen.findByText(/resultado da operação anterior é incerto/);
      expect(screen.queryByRole("button", { name: /Confirmo que verifiquei/ })).toBeNull();
      expect(
        (
          (await screen.findByRole("button", {
            name: "Apagar chave de OpenAI",
          })) as HTMLButtonElement
        ).disabled,
      ).toBe(true);
      expect(mocks.mutate).toHaveBeenCalledTimes(1);
    } finally {
      storageWrite.mockRestore();
    }
  });
  it("exclui credencial histórica sem permitir cadastro ou troca", async () => {
    const historical = KeyOverviewSchema.parse({
      versao_contrato: 1,
      provedores_permitidos: [],
      tipos_conta_permitidos: {},
      chaves: [{ provedor: "legado", ultimos_quatro: "1234" }],
    });
    mocks.overview.mockResolvedValue(historical);
    expect(
      KeyChallengeRequestSchema.safeParse({ acao: "trocar", provedor: "legado" }).success,
    ).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "cadastrar",
        provedor: "legado",
        desafio_id: "d",
        codigo_mfa: "123456",
      }).success,
    ).toBe(false);
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de legado" }));
    const code = await screen.findByLabelText("Código MFA novo");
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        "usuario-sintetico",
        {
          acao: "apagar",
          provedor: "legado",
          desafio_id: "desafio-sintetico",
          codigo_mfa: "123456",
        },
        expect.any(AbortSignal),
      ),
    );
  });
  it("mantém operações bloqueadas após rejeição sem código de negócio", async () => {
    mocks.mutate.mockRejectedValue(new KeyServiceError("falha"));
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await screen.findByText(/resultado da operação anterior é incerto/);
    expect(
      ((await screen.findByRole("button", { name: "Apagar chave de OpenAI" })) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
  it("rejeita respostas com segredo e operações sem MFA ou aceite", () => {
    expect(KeyOverviewSchema.safeParse({ ...overview, chave: "segredo-sintetico" }).success).toBe(
      false,
    );
    expect(
      KeyOverviewSchema.safeParse({
        ...overview,
        chaves: [{ ...overview.chaves[0], chave: "segredo" }],
      }).success,
    ).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "cadastrar",
        provedor: "openai",
        desafio_id: "x",
        chave: "segredo-sintetico",
        aceite_lgpd: true,
      }).success,
    ).toBe(false);
    expect(
      KeyMutationSchema.safeParse({
        acao: "trocar",
        provedor: "openai",
        desafio_id: "x",
        codigo_mfa: "123456",
        chave: "segredo-sintetico",
        aceite_lgpd: false,
      }).success,
    ).toBe(false);
  });
  it.each(["advogado", "SUPER_ADMIN", "Super Admin", "Administrador"])(
    "nega o papel %s sem consultar o servidor",
    (role) => {
      mocks.auth.mockReturnValue({
        loading: false,
        isAuthenticated: true,
        profile: { role: { name: role } },
      });
      render(<TenantKeyPage />);
      expect(screen.getByRole("alert").textContent).toContain("restrito");
      expect(mocks.overview).not.toHaveBeenCalled();
    },
  );
  it("mostra bloqueio quando a rota não está disponível", async () => {
    mocks.overview.mockRejectedValue(new Error("falha"));
    render(<TenantKeyPage />);
    expect(await screen.findByText("BLOQUEADO_POR_BACKEND")).toBeTruthy();
    expect(screen.queryByLabelText("Chave do provedor")).toBeNull();
  });
  it.each([
    { kind: "sessao" as const, text: "Sua sessão expirou" },
    { kind: "proibido" as const, text: "Acesso negado pelo servidor" },
  ])("orienta sobre $kind sem revelar erro do servidor", async ({ kind, text }) => {
    mocks.overview.mockRejectedValue(new KeyServiceError(kind));
    render(<TenantKeyPage />);
    expect((await screen.findByRole("alert")).textContent).toContain(text);
  });
  it("exige desafio novo, aceite e código para troca e limpa o formulário", async () => {
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
    const key = await screen.findByLabelText("Chave do provedor");
    fireEvent.change(key, { target: { value: "segredo-sintetico" } });
    fireEvent.change(screen.getByLabelText("Código MFA novo"), { target: { value: "123456" } });
    fireEvent.change(screen.getByLabelText("Tipo de conta aprovado no G3"), {
      target: { value: "Conta aprovada G3" },
    });
    screen.getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar operação" }));
    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        "usuario-sintetico",
        {
          acao: "trocar",
          provedor: "openai",
          desafio_id: "desafio-sintetico",
          codigo_mfa: "123456",
          chave: "segredo-sintetico",
          aceite_lgpd: {
            tipo_conta: "Conta aprovada G3",
            sem_treinamento: true,
            retencao: true,
            contrato: true,
            transferencia: true,
          },
        },
        expect.any(AbortSignal),
      ),
    );
    expect(key.getAttribute("value")).not.toBe("segredo-sintetico");
    expect(await screen.findByText("Operação confirmada pelo servidor.")).toBeTruthy();
  });
  it("exige desafio também para excluir e avisa sobre cobrança", async () => {
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    await screen.findByLabelText("Código MFA novo");
    expect(screen.queryByLabelText("Chave do provedor")).toBeNull();
    expect(screen.getByText(/pode continuar sendo processada e cobrada/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Código MFA novo"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await waitFor(() =>
      expect(mocks.mutate).toHaveBeenCalledWith(
        "usuario-sintetico",
        {
          acao: "apagar",
          provedor: "openai",
          desafio_id: "desafio-sintetico",
          codigo_mfa: "123456",
        },
        expect.any(AbortSignal),
      ),
    );
  });
  it("bloqueia operações offline", () => {
    mocks.online.mockReturnValue(false);
    render(<TenantKeyPage />);
    expect(screen.getByRole("alert").textContent).toContain("Offline");
    expect(mocks.overview).not.toHaveBeenCalled();
  });
  it("impede envio duplo síncrono e mantém bloqueio após falha", async () => {
    let rejectMutation: (error: unknown) => void = () => {};
    mocks.mutate.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectMutation = reject;
      }),
    );
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    const code = await screen.findByLabelText("Código MFA novo");
    fireEvent.change(code, { target: { value: "123456" } });
    const form = code.closest("form");
    if (!form) throw new Error("Formulário ausente");
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(mocks.mutate).toHaveBeenCalledTimes(1);
    await act(async () => rejectMutation(new KeyServiceError("bloqueado")));
    expect(await screen.findByText(/resultado da operação anterior é incerto/)).toBeTruthy();
    expect(
      (await screen.findByRole("button", { name: "Apagar chave de OpenAI" })).hasAttribute(
        "disabled",
      ),
    ).toBe(true);
  });
  it("move e restaura o foco ao abrir e cancelar", async () => {
    render(<TenantKeyPage />);
    const button = await screen.findByRole("button", { name: "Trocar chave de OpenAI" });
    fireEvent.click(button);
    const input = await screen.findByLabelText("Chave do provedor");
    await waitFor(() => expect(document.activeElement).toBe(input));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(document.activeElement).toBe(button);
  });
  it("ignora desafio tardio após ficar offline e reconectar", async () => {
    let resolveChallenge: (value: { desafio_id: string }) => void = () => {};
    mocks.challenge.mockReturnValue(
      new Promise((resolve) => {
        resolveChallenge = resolve;
      }),
    );
    const view = render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
    mocks.online.mockReturnValue(false);
    view.rerender(<TenantKeyPage />);
    expect(screen.getByRole("alert").textContent).toContain("Offline");
    mocks.online.mockReturnValue(true);
    view.rerender(<TenantKeyPage />);
    await screen.findByRole("button", { name: "Trocar chave de OpenAI" });
    await act(async () => resolveChallenge({ desafio_id: "antigo" }));
    expect(screen.queryByLabelText("Chave do provedor")).toBeNull();
  });
  it("não libera mutação na reconexão e exige reconciliação após falha ambígua", async () => {
    let rejectMutation: (error: unknown) => void = () => {};
    mocks.mutate.mockReturnValue(
      new Promise((_, reject) => {
        rejectMutation = reject;
      }),
    );
    const view = render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    const code = await screen.findByLabelText("Código MFA novo");
    fireEvent.change(code, { target: { value: "123456" } });
    const form = code.closest("form");
    if (!form) throw new Error("Formulário ausente");
    fireEvent.submit(form);
    mocks.online.mockReturnValue(false);
    view.rerender(<TenantKeyPage />);
    mocks.online.mockReturnValue(true);
    view.rerender(<TenantKeyPage />);
    const button = await screen.findByRole("button", { name: "Apagar chave de OpenAI" });
    expect(button.hasAttribute("disabled")).toBe(true);
    fireEvent.click(button);
    expect(mocks.challenge).toHaveBeenCalledTimes(1);
    await act(async () => rejectMutation(new Error("conexão interrompida")));
    await screen.findByText(/resultado da operação anterior é incerto/);
    expect(screen.queryByRole("button", { name: /Confirmo que verifiquei/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Atualizar estado" }));
    await waitFor(() => expect(mocks.overview.mock.calls.length).toBeGreaterThan(1));
    const blocked = await screen.findByRole("button", { name: "Apagar chave de OpenAI" });
    expect((blocked as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(blocked);
    expect(mocks.challenge).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem(pendingStorageKey())).toBe("1");
    view.unmount();
    render(<TenantKeyPage />);
    expect(
      ((await screen.findByRole("button", { name: "Apagar chave de OpenAI" })) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(mocks.mutate).toHaveBeenCalledTimes(1);
  });

  it("permite apagar chave de provedor removido sem permitir cadastro ou troca", async () => {
    mocks.overview.mockResolvedValue({
      ...overview,
      provedores_permitidos: [],
      tipos_conta_permitidos: {},
    });
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    expect(screen.queryByRole("button", { name: "Trocar chave de OpenAI" })).toBeNull();
    await screen.findByLabelText("Código MFA novo");
    expect(mocks.challenge).toHaveBeenCalledWith(
      "usuario-sintetico",
      "apagar",
      "openai",
      expect.any(AbortSignal),
    );
  });

  it("preserva o formulário quando o contrato rejeita o tipo de conta", async () => {
    const longType = "a".repeat(121);
    mocks.overview.mockResolvedValue({
      ...overview,
      tipos_conta_permitidos: { openai: [longType] },
    });
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
    const key = await screen.findByLabelText("Chave do provedor");
    fireEvent.change(key, { target: { value: "segredo-sintetico" } });
    fireEvent.change(screen.getByLabelText("Código MFA novo"), { target: { value: "123456" } });
    fireEvent.change(screen.getByLabelText("Tipo de conta aprovado no G3"), {
      target: { value: longType },
    });
    screen.getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    const form = key.closest("form");
    if (!form) throw new Error("Formulário ausente");
    fireEvent.submit(form);
    expect((key as HTMLInputElement).value).toBe("segredo-sintetico");
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
