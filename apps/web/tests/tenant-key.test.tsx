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
  current: vi.fn(),
  result: vi.fn(),
  reserve: vi.fn(),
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
  tenantKeyService: {
    overview: mocks.overview,
    challenge: mocks.challenge,
    mutate: mocks.mutate,
    current: mocks.current,
    result: mocks.result,
    reserve: mocks.reserve,
  },
}));
import { TenantKeyPage } from "../src/modules/ai/tenant-key/TenantKeyPage";
import { KeyServiceError } from "../src/modules/ai/tenant-key/service";
import { LEGACY_SESSION_INVALIDATED } from "@/services/auth/legacy-session";

it("preserva o desafio e os campos ao recuperar foco com sessão válida", async () => {
  render(<TenantKeyPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
  const code = await screen.findByLabelText("Código MFA novo");
  fireEvent.change(code, { target: { value: "123456" } });
  const key = screen.getByLabelText("Chave do provedor");
  fireEvent.change(key, { target: { value: "chave-sintetica" } });
  const calls = mocks.current.mock.calls.length;
  act(() => window.dispatchEvent(new Event("focus")));
  await waitFor(() => expect(mocks.current.mock.calls.length).toBeGreaterThan(calls));
  await waitFor(() =>
    expect(
      (screen.getByRole("button", { name: "Confirmar operação" }) as HTMLButtonElement).disabled,
    ).toBe(false),
  );
  expect(screen.getByLabelText("Código MFA novo")).toBe(code);
  expect((code as HTMLInputElement).value).toBe("123456");
  expect((key as HTMLInputElement).value).toBe("chave-sintetica");
  expect(mocks.challenge).toHaveBeenCalledTimes(1);
});

it("não reconcilia nem substitui o ID durante mutação local ao alternar conexão e foco", async () => {
  let finishReserve!: (value: { status: string }) => void;
  let finishMutation!: (value: { status: string }) => void;
  mocks.reserve.mockReturnValue(
    new Promise((resolve) => {
      finishReserve = resolve;
    }),
  );
  mocks.mutate.mockReturnValue(
    new Promise((resolve) => {
      finishMutation = resolve;
    }),
  );
  const { rerender } = render(<TenantKeyPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
  fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
  await waitFor(() => expect(mocks.reserve).toHaveBeenCalledTimes(1));
  const id = mocks.reserve.mock.calls[0]?.[2];
  const currentCalls = mocks.current.mock.calls.length;
  const storageKey =
    "tenant-key-operation:" +
    JSON.stringify(["usuario-sintetico", `empresa-sintetica-${testScope}`]);
  mocks.online.mockReturnValue(false);
  rerender(<TenantKeyPage />);
  act(() => window.dispatchEvent(new Event("focus")));
  mocks.online.mockReturnValue(true);
  rerender(<TenantKeyPage />);
  act(() => window.dispatchEvent(new Event("focus")));
  expect(mocks.current).toHaveBeenCalledTimes(currentCalls);
  expect(mocks.result).not.toHaveBeenCalled();
  expect(mocks.reserve).toHaveBeenCalledTimes(1);
  expect(sessionStorage.getItem(storageKey)).toBe(id);
  await act(async () => finishReserve({ status: "PENDENTE" }));
  await waitFor(() => expect(mocks.mutate).toHaveBeenCalledTimes(1));
  expect(mocks.mutate.mock.calls[0]?.[2]).toBe(id);
  expect(mocks.current).toHaveBeenCalledTimes(currentCalls);
  await act(async () => finishMutation({ status: "CONCLUIDO" }));
  await waitFor(() => expect(mocks.current.mock.calls.length).toBeGreaterThan(currentCalls));
  expect(sessionStorage.getItem(storageKey)).toBeNull();
});

const overview = {
  versao_contrato: 1,
  provedores_permitidos: ["openai"],
  tipos_conta_permitidos: { openai: ["Conta aprovada G3"] },
  chaves: [{ provedor: "openai", ultimos_quatro: "1234" }],
};

it("ignora resumo antigo após iniciar mutação durante reconciliações sucessivas", async () => {
  let finishOld!: (value: typeof overview) => void;
  let finishMutation!: (value: { status: string }) => void;
  const oldOverview = new Promise<typeof overview>((resolve) => {
    finishOld = resolve;
  });
  mocks.mutate.mockReturnValue(
    new Promise((resolve) => {
      finishMutation = resolve;
    }),
  );
  render(<TenantKeyPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
  fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
    target: { value: "123456" },
  });
  mocks.overview.mockReturnValueOnce(oldOverview);
  const calls = mocks.overview.mock.calls.length;
  act(() => window.dispatchEvent(new Event("focus")));
  await waitFor(() => expect(mocks.overview.mock.calls.length).toBe(calls + 1));
  // Uma nova reconciliação libera o formulário enquanto a resposta anterior permanece pendente.
  act(() => window.dispatchEvent(new Event("focus")));
  await waitFor(() => expect(mocks.overview.mock.calls.length).toBe(calls + 2));
  const confirm = screen.getByRole("button", { name: "Confirmar exclusão" });
  await waitFor(() => expect((confirm as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(confirm);
  await waitFor(() => expect(mocks.mutate).toHaveBeenCalledTimes(1));
  const id = mocks.mutate.mock.calls[0]?.[2];
  const storageKey =
    "tenant-key-operation:" +
    JSON.stringify(["usuario-sintetico", `empresa-sintetica-${testScope}`]);
  await act(async () => finishOld({ ...overview, chaves: [] }));
  expect(sessionStorage.getItem(storageKey)).toBe(id);
  expect(screen.getByText(/Chave cadastrada · final 1234/)).toBeTruthy();
  expect(
    (screen.getByRole("button", { name: "Apagar chave de OpenAI" }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(mocks.mutate).toHaveBeenCalledTimes(1);
  await act(async () => finishMutation({ status: "CONCLUIDO" }));
  await screen.findByText("Operação confirmada pelo servidor.");
  await waitFor(() => expect(sessionStorage.getItem(storageKey)).toBeNull());
  await screen.findByRole("button", { name: "Apagar chave de OpenAI" });
});
let testScope = 0;
beforeEach(() => {
  testScope += 1;
  mocks.backend = true;
  vi.resetAllMocks();
  mocks.auth.mockReturnValue({
    loading: false,
    isAuthenticated: true,
    user: { id: "usuario-sintetico" },
    hasProfileError: false,
    profile: {
      id: "usuario-sintetico",
      company_id: `empresa-sintetica-${testScope}`,
      role: { name: "admin_empresa" },
    },
  });
  mocks.online.mockReturnValue(true);
  mocks.overview.mockResolvedValue(overview);
  mocks.challenge.mockResolvedValue({ desafio_id: "desafio-sintetico" });
  mocks.reserve.mockResolvedValue({ status: "PENDENTE" });
  mocks.current.mockResolvedValue({ bloqueada: false, operacao: null });
  mocks.result.mockImplementation(async (_u, _c, id) => ({ operacao_id: id, status: "PENDENTE" }));
  mocks.mutate.mockResolvedValue({ status: "CONCLUIDO" });
});
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("chave própria de IA", () => {
  it("preserva o ID após 404 e só libera após estado terminal autenticado", async () => {
    const scope = JSON.stringify(["usuario-sintetico", `empresa-sintetica-${testScope}`]);
    const id = "12345678-1234-4234-8234-123456789abc";
    sessionStorage.setItem("tenant-key-operation:" + scope, id);
    mocks.result.mockRejectedValue(new KeyServiceError("bloqueado"));
    render(<TenantKeyPage />);
    await screen.findByText(/resultado da operação anterior é incerto/);
    expect(sessionStorage.getItem("tenant-key-operation:" + scope)).toBe(id);
    expect(mocks.reserve).not.toHaveBeenCalled();
    expect(mocks.mutate).not.toHaveBeenCalled();
    mocks.result.mockResolvedValue({ operacao_id: id, status: "REJEITADO" });
    fireEvent.click(screen.getByRole("button", { name: "Consultar resultado" }));
    await screen.findByRole("button", { name: "Trocar chave de OpenAI" });
    expect(sessionStorage.getItem("tenant-key-operation:" + scope)).toBeNull();
  });

  it("invalida a sessão durante a reserva e impede envio tardio de segredo", async () => {
    let finish!: (value: { status: string }) => void;
    mocks.reserve.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await waitFor(() => expect(mocks.reserve).toHaveBeenCalled());
    const signal = mocks.reserve.mock.calls[0]?.[4] as AbortSignal;
    act(() => window.dispatchEvent(new Event(LEGACY_SESSION_INVALIDATED)));
    expect(await screen.findByText(/Sua sessão expirou/)).toBeTruthy();
    expect(signal.aborted).toBe(true);
    await act(async () => finish({ status: "PENDENTE" }));
    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(
      sessionStorage.getItem(
        "tenant-key-operation:" +
          JSON.stringify(["usuario-sintetico", `empresa-sintetica-${testScope}`]),
      ),
    ).toBeTruthy();
  });
  it("preserva o formulário aberto e associa erros aos campos", async () => {
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
    const key = await screen.findByLabelText("Chave do provedor");
    expect(
      (screen.getByRole("button", { name: "Apagar chave de OpenAI" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Confirmar operação" }));
    expect(key.getAttribute("aria-invalid")).toBe("true");
    expect(key.getAttribute("aria-describedby")).toBe("tenant-key-secret-error");
    await waitFor(() => expect(document.activeElement).toBe(key));
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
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
        expect.stringContaining("empresa-sintetica-"),
        expect.any(String),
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
        expect.stringContaining("empresa-sintetica-"),
        expect.any(String),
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
        expect.stringContaining("empresa-sintetica-"),
        expect.any(String),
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
      expect.stringContaining("empresa-sintetica-"),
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
  it("nega perfil de outra identidade antes de consultar", () => {
    mocks.auth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: { id: "usuario-a" },
      profile: { id: "usuario-b", company_id: "empresa", role: { name: "admin_empresa" } },
    });
    render(<TenantKeyPage />);
    expect(screen.getByRole("alert")).toHaveTextContent("restrito");
    expect(mocks.current).not.toHaveBeenCalled();
    expect(mocks.overview).not.toHaveBeenCalled();
  });
  it("bloqueia quando outra aba ou administrador possui operação ativa", async () => {
    mocks.reserve.mockResolvedValue({ status: "PENDENTE" });
    mocks.current.mockResolvedValue({ bloqueada: true, operacao: null });
    render(<TenantKeyPage />);
    await screen.findByText(/resultado da operação anterior é incerto/);
    expect(mocks.overview).not.toHaveBeenCalled();
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
  it("consulta o ID após falha e só desbloqueia com resultado terminal", async () => {
    mocks.mutate.mockRejectedValue(new Error("falha"));
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Apagar chave de OpenAI" }));
    fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar exclusão" }));
    await screen.findByText(/resultado da operação anterior é incerto/);
    const id = mocks.mutate.mock.calls[0]?.[2];
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    await waitFor(() =>
      expect(mocks.result).toHaveBeenCalledWith(
        "usuario-sintetico",
        expect.stringContaining("empresa-sintetica-"),
        id,
        expect.any(AbortSignal),
      ),
    );
    mocks.result.mockResolvedValue({ operacao_id: id, status: "REJEITADO" });
    fireEvent.click(screen.getByRole("button", { name: "Consultar resultado" }));
    await screen.findByRole("button", { name: "Apagar chave de OpenAI" });
    expect(mocks.mutate).toHaveBeenCalledTimes(1);
  });
  it("não envia segredo quando a reserva falha", async () => {
    mocks.reserve.mockRejectedValue(new Error("reserva indisponível"));
    render(<TenantKeyPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Trocar chave de OpenAI" }));
    fireEvent.change(await screen.findByLabelText("Chave do provedor"), {
      target: { value: "segredo-sintetico" },
    });
    fireEvent.change(await screen.findByLabelText("Código MFA novo"), {
      target: { value: "123456" },
    });
    fireEvent.change(screen.getByLabelText("Tipo de conta aprovado no G3"), {
      target: { value: "Conta aprovada G3" },
    });
    screen.getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar operação" }));
    await screen.findByText(/resultado da operação anterior é incerto/);
    await waitFor(() => expect(mocks.result).toHaveBeenCalled());
    expect(mocks.reserve).toHaveBeenCalledTimes(1);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
