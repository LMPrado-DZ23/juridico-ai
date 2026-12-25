// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRouter } from "../src/router";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getUser: vi.fn(),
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
  supabase: { auth: { getSession: mocks.getSession, getUser: mocks.getUser } },
}));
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
  showSessionValidationNotice: vi.fn(),
  withSessionValidationTimeout: (operation: Promise<unknown>) => operation,
}));

beforeEach(() => {
  vi.stubGlobal("window", new EventTarget());
  vi.clearAllMocks();
  mocks.getQueryData.mockReturnValue(undefined);
  mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "u" } } }, error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { id: "u" } }, error: null });
  mocks.profile.mockResolvedValue({ id: "u", company_id: "empresa", role_id: "r" });
});

afterEach(() => vi.unstubAllGlobals());

describe("SEC-01 entrada em rota protegida", () => {
  it("hidrata a sessão após login antes da montagem do hook", async () => {
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await validate("/dashboard");
    expect(mocks.getUser).toHaveBeenCalledOnce();
    expect(mocks.profile).toHaveBeenCalledWith(expect.anything(), "u");
    expect(mocks.setQueryData).toHaveBeenCalledWith(["session"], { user: { id: "u" } });
  });
  it("bloqueia sessão encerrada durante a consulta de perfil", async () => {
    mocks.getSession
      .mockResolvedValueOnce({ data: { session: { user: { id: "u" } } }, error: null })
      .mockResolvedValueOnce({ data: { session: null }, error: null });
    getRouter();
    const validate = mocks.install.mock.calls[0]?.[1] as (path: string) => Promise<void>;
    await expect(validate("/processos")).rejects.toMatchObject({ reason: "invalid" });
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
