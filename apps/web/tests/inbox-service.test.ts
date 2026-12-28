import { beforeEach, expect, it, vi } from "vitest";
import { createInboxPort } from "@/modules/notifications/inbox-service";

const mock = vi.hoisted(() => ({ enabled: false, request: vi.fn() }));
vi.mock("@/modules/notifications/inbox-config", () => ({
  get INBOX_BACKEND_HOMOLOGADO() {
    return mock.enabled;
  },
}));
vi.mock("@/services/api-client", () => ({ apiRequest: mock.request }));
beforeEach(() => {
  mock.enabled = false;
  mock.request.mockReset();
});
const scope = { userId: "usuario-a", companyId: "empresa-a" };
const signal = () => new AbortController().signal;

it("não consulta nem altera avisos antes da homologação", async () => {
  const port = createInboxPort(scope.userId, scope.companyId);
  await expect(port.list(undefined, signal())).rejects.toThrow();
  await expect(port.markRead("aviso-1", signal())).rejects.toThrow();
  expect(mock.request).not.toHaveBeenCalled();
});

it("usa identidade esperada, cursor codificado e transporte sensível", async () => {
  mock.enabled = true;
  mock.request.mockResolvedValue({ ...scope, items: [], next: "proxima" });
  const port = createInboxPort(scope.userId, scope.companyId);
  await expect(port.list("a/b", signal())).resolves.toEqual({ items: [], next: "proxima" });
  expect(mock.request).toHaveBeenCalledWith(
    "/api/v1/notificacoes?cursor=a%2Fb",
    expect.objectContaining({
      expectedUserId: scope.userId,
      sensitive: true,
      headers: { "X-Expected-Company-Id": scope.companyId },
    }),
  );
});

it("rejeita respostas de outra empresa ou aviso", async () => {
  mock.enabled = true;
  const port = createInboxPort(scope.userId, scope.companyId);
  mock.request.mockResolvedValueOnce({ ...scope, companyId: "empresa-b", items: [] });
  await expect(port.list(undefined, signal())).rejects.toThrow();
  mock.request.mockResolvedValueOnce({ ...scope, id: "outro", read: true });
  await expect(port.markRead("aviso-1", signal())).rejects.toThrow();
});

it("não envia identificadores inválidos ou requisições canceladas", async () => {
  mock.enabled = true;
  const port = createInboxPort(scope.userId, scope.companyId);
  const controller = new AbortController();
  controller.abort();
  await expect(port.list(undefined, controller.signal)).rejects.toThrow();
  await expect(port.markRead("../outro", signal())).rejects.toThrow();
  expect(mock.request).not.toHaveBeenCalled();
});
