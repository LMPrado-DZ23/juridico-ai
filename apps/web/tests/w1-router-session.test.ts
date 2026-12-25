// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRouter } from "../src/router";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getUser: vi.fn(),
  signal: new AbortController().signal,
  notice: vi.fn(),
  getQueryData: vi.fn(),
  setQueryData: vi.fn(),
  install: vi.fn<(...args: unknown[]) => void>(),
  profile: vi.fn(),
  invalidate: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ createRouter: () => ({ history: {} }) }));
vi.mock("../src/routeTree.gen", () => ({ routeTree: {} }));
vi.mock("../src/services/query-client", () => ({
  createQueryClient: () => ({ getQueryData: mocks.getQueryData, setQueryData: mocks.setQueryData }),
}));
vi.mock("../src/integrations/supabase/client", () => ({
  legacySessionSignal: () => mocks.signal,
  supabase: { auth: { getSession: mocks.getSession } },
}));
vi.mock("../src/services/auth/legacy-token", () => ({ getLegacyTokenUser: mocks.getUser }));
vi.mock("../src/services/auth/legacy-session", () => ({
  invalidateLegacySession: mocks.invalidate,
  LEGACY_SESSION_INVALIDATED: "test:invalidated",
}));
vi.mock("../src/services/history-session-cache", () => ({
  SessionValidationError: class extends Error {
    constructor(readonly reason: string) {
      super(reason);
    }
  },
  installHistorySessionValidation: mocks.install,
  revalidateApiProfile: mocks.profile,
  showSessionValidationNotice: mocks.notice,
  withSessionValidationTimeout: (operation: Promise<unknown>) => operation,
}));

beforeEach(() => {
  vi.stubGlobal("window", new EventTarget());
  vi.clearAllMocks();
  mocks.getQueryData.mockReturnValue(undefined);
  mocks.getSession.mockResolvedValue({
    data: { session: { user: { id: "u" }, access_token: "token-u" } },
    error: null,
  });
  mocks.getUser.mockResolvedValue({ data: { user: { id: "u" } }, error: null });
  mocks.profile.mockResolvedValue({ id: "u", company_id: "empresa", role_id: "r" });
});

afterEach(() => vi.unstubAllGlobals());

describe("SEC-01 entrada em rota protegida", () => {
  it("reconcilia cache de outro usuário somente após confirmar a sessão na rede", async () => {
    mocks.getQueryData.mockReturnValue({ user: { id: "anterior" }, access_token: "antigo" });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await validate("/dashboard");
    expect(mocks.getUser).toHaveBeenCalledWith("token-u");
    expect(mocks.setQueryData).toHaveBeenCalledWith(["session"], {
      user: { id: "u" },
      access_token: "token-u",
    });
  });
  it("preserva cache de uma terceira sessão que chegou durante a validação", async () => {
    mocks.getQueryData
      .mockReturnValueOnce({ user: { id: "anterior" }, access_token: "antigo" })
      .mockReturnValue({ user: { id: "novo" }, access_token: "novo" });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await expect(validate("/dashboard")).rejects.toMatchObject({ reason: "network" });
    expect(mocks.setQueryData).not.toHaveBeenCalled();
  });
  it("preserva token novo do mesmo usuário recebido durante a validação", async () => {
    mocks.getQueryData
      .mockReturnValueOnce({ user: { id: "anterior" }, access_token: "antigo" })
      .mockReturnValue({ user: { id: "u" }, access_token: "token-novo" });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await expect(validate("/dashboard")).rejects.toMatchObject({ reason: "network" });
    expect(mocks.setQueryData).not.toHaveBeenCalled();
  });
  it("hidrata a sessão após login antes da montagem do hook", async () => {
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await validate("/dashboard");
    expect(mocks.getUser).toHaveBeenCalledExactlyOnceWith("token-u");
    expect(mocks.profile).toHaveBeenCalledWith(expect.anything(), "u");
    expect(mocks.setQueryData).toHaveBeenCalledWith(["session"], {
      user: { id: "u" },
      access_token: "token-u",
    });
  });
  it("bloqueia sessão encerrada durante a consulta de perfil", async () => {
    mocks.getSession
      .mockResolvedValueOnce({
        data: { session: { user: { id: "u" }, access_token: "token-u" } },
        error: null,
      })
      .mockResolvedValueOnce({ data: { session: null }, error: null });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await expect(validate("/processos")).rejects.toMatchObject({ reason: "network" });
    expect(mocks.setQueryData).not.toHaveBeenCalled();
  });
  it("não consulta perfil em rota pública e falha fechado sem API", async () => {
    mocks.profile.mockRejectedValue(new Error("offline"));
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await validate("/auth/login");
    expect(mocks.getSession).not.toHaveBeenCalled();
    await expect(validate("/processos")).rejects.toMatchObject({ reason: "network" });
    expect(mocks.setQueryData).not.toHaveBeenCalled();
  });
});

it("informa falha de rede na reconfirmação sem invalidar a sessão", async () => {
  mocks.getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { status: 403, code: "session_not_found" },
  });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const failure = mocks.install.mock.calls[0]?.[2] as (reason: "invalid") => void;
  await expect(validate("/dashboard")).rejects.toMatchObject({ reason: "invalid" });
  mocks.getSession.mockRejectedValueOnce(new Error("offline"));
  failure("invalid");
  await vi.waitFor(() => expect(mocks.notice).toHaveBeenCalledWith("network", undefined));
  expect(mocks.invalidate).not.toHaveBeenCalled();
  expect(mocks.setQueryData).not.toHaveBeenCalled();
});

describe("W1 - rotas publicas", () => {
  it.each(["/precos", "/ajuda", "/demo", "/piloto"])(
    "permite %s sem consultar sessao ou perfil",
    async (path) => {
      getRouter();
      const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
      await validate(path);
      expect(mocks.getSession).not.toHaveBeenCalled();
      expect(mocks.getUser).not.toHaveBeenCalled();
      expect(mocks.profile).not.toHaveBeenCalled();
    },
  );
  it("nao libera uma rota privada com prefixo publico", async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null }, error: null });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await expect(validate("/piloto/administracao")).rejects.toMatchObject({ reason: "invalid" });
  });
});

it("descarta a resposta antiga quando uma nova navegação começou", async () => {
  let finish!: (value: unknown) => void;
  mocks.getUser.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const old = validate("/processos");
  await vi.waitFor(() => expect(finish).toBeDefined());
  await validate("/dashboard");
  finish({ data: { user: null }, error: { status: 403 } });
  await expect(old).rejects.toMatchObject({ reason: "network" });
  expect(mocks.invalidate).not.toHaveBeenCalled();
});

it("nao invalida a sessao nova ao receber falha da anterior", async () => {
  mocks.getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { status: 403, code: "session_not_found" },
  });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const failure = mocks.install.mock.calls[0]?.[2] as (reason: "invalid") => void;
  await expect(validate("/processos")).rejects.toMatchObject({ reason: "invalid" });
  mocks.getSession.mockResolvedValue({
    data: { session: { user: { id: "novo" }, access_token: "token-novo" } },
    error: null,
  });
  failure("invalid");
  await Promise.resolve();
  await Promise.resolve();
  expect(mocks.invalidate).not.toHaveBeenCalled();
  expect(mocks.setQueryData).not.toHaveBeenCalled();
  expect(mocks.notice).toHaveBeenCalledWith("network", undefined);
});

it("trata uma resposta 403 sem código de sessão como falha transitória", async () => {
  mocks.getUser.mockResolvedValueOnce({ data: { user: null }, error: { status: 403 } });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  await expect(validate("/processos")).rejects.toMatchObject({ reason: "network" });
  expect(mocks.invalidate).not.toHaveBeenCalled();
  expect(mocks.profile).not.toHaveBeenCalled();
});

it("invalida o mesmo token recusado mesmo após navegar para uma rota pública", async () => {
  mocks.getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { status: 403, code: "session_not_found" },
  });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const failure = mocks.install.mock.calls[0]?.[2] as (reason: "invalid") => void;
  await expect(validate("/processos")).rejects.toMatchObject({ reason: "invalid" });
  let finish!: (value: unknown) => void;
  mocks.getSession.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  failure("invalid");
  await validate("/auth/login");
  finish({ data: { session: { user: { id: "u" }, access_token: "token-u" } }, error: null });
  await vi.waitFor(() => expect(mocks.invalidate).toHaveBeenCalledOnce());
  expect(mocks.setQueryData).toHaveBeenCalledWith(["session"], null);
});

it("preserva um token novo após navegação pública durante a confirmação", async () => {
  mocks.getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { status: 403, code: "session_not_found" },
  });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const failure = mocks.install.mock.calls[0]?.[2] as (reason: "invalid") => void;
  await expect(validate("/processos")).rejects.toMatchObject({ reason: "invalid" });
  let finish!: (value: unknown) => void;
  mocks.getSession.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  failure("invalid");
  await validate("/auth/login");
  finish({ data: { session: { user: { id: "u" }, access_token: "novo" } }, error: null });
  await vi.waitFor(() => expect(mocks.notice).toHaveBeenCalledWith("network", undefined));
  expect(mocks.invalidate).not.toHaveBeenCalled();
  expect(mocks.setQueryData).not.toHaveBeenCalled();
});

it("preserva a sessão validada novamente enquanto a falha anterior é reconfirmada", async () => {
  mocks.getUser.mockResolvedValueOnce({
    data: { user: null },
    error: { status: 403, code: "session_not_found" },
  });
  getRouter();
  const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
  const failure = mocks.install.mock.calls[0]?.[2] as (reason: "invalid") => void;
  await expect(validate("/processos")).rejects.toMatchObject({ reason: "invalid" });
  let finish!: (value: unknown) => void;
  mocks.getSession.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  failure("invalid");
  await validate("/dashboard");
  finish({ data: { session: { user: { id: "u" }, access_token: "token-u" } }, error: null });
  await Promise.resolve();
  await Promise.resolve();
  expect(mocks.invalidate).not.toHaveBeenCalled();
  expect(mocks.notice).not.toHaveBeenCalled();
});
