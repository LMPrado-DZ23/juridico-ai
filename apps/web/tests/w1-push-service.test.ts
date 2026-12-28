import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PushPreferencesSchema,
  PushSubscriptionSchema,
  PushStatusSchema,
} from "../../../packages/contracts/src/push-preferences";
import { createPushService } from "@/modules/notifications/push-service";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api-client")>()),
  apiRequest: mocks.request,
}));
vi.mock("@/modules/notifications/push-service-config", () => ({ PUSH_BACKEND_HOMOLOGADO: true }));

const key = Buffer.from([4, ...Array(64).fill(0)]).toString("base64url");
const auth = Buffer.alloc(16).toString("base64url");
const endpoint = "https://push.example.test/synthetic";
const preferences = {
  aprovacao_pendente: true,
  aprovacao_devolvida: false,
  prazo_proximo: false,
  inventario_concluido: false,
  inventario_falhou: false,
  debate_concluido: false,
  debate_teto: false,
  convite: false,
  conexao_revogada: false,
};
const subscription = { endpoint, keys: { p256dh: key, auth } };
const scope = { userId: "user-a", companyId: "company-a" };
beforeEach(() => {
  mocks.request.mockReset();
});

describe("contrato de push", () => {
  it("recusa chaves, endpoints e campos de autoridade inválidos", () => {
    expect(
      PushSubscriptionSchema.safeParse({ ...subscription, endpoint: "http://localhost/" }).success,
    ).toBe(false);
    expect(
      PushSubscriptionSchema.safeParse({ ...subscription, keys: { p256dh: key, auth: "bad" } })
        .success,
    ).toBe(false);
    expect(PushSubscriptionSchema.safeParse({ ...subscription, companyId: "other" }).success).toBe(
      false,
    );
    expect(PushPreferencesSchema.safeParse({ ...preferences, convite: 1 }).success).toBe(false);
    expect(
      PushStatusSchema.safeParse({ ...scope, enabled: false, preferences, publicVapidKey: "bad" })
        .success,
    ).toBe(false);
  });
  it("vincula a leitura à identidade e rejeita outra empresa", async () => {
    mocks.request.mockResolvedValue({
      ...scope,
      companyId: "company-b",
      enabled: false,
      preferences,
      publicVapidKey: key,
    });
    await expect(
      createPushService(scope.userId, scope.companyId).getStatus(
        null,
        new AbortController().signal,
      ),
    ).rejects.toThrow();
    expect(mocks.request).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        expectedUserId: scope.userId,
        headers: { "X-Expected-Company-Id": scope.companyId },
        body: { endpoint: null },
      }),
    );
  });
  it("recusa estado ativo sem inscrição local", async () => {
    mocks.request.mockResolvedValue({ ...scope, enabled: true, preferences, publicVapidKey: key });
    await expect(
      createPushService(scope.userId, scope.companyId).getStatus(
        null,
        new AbortController().signal,
      ),
    ).rejects.toThrow();
  });
  it("salva e remove sem enviar autoridade do cliente", async () => {
    mocks.request.mockResolvedValue({ ...scope, ok: true });
    const port = createPushService(scope.userId, scope.companyId).createPort(key);
    const signal = new AbortController().signal;
    await port.saveSubscription(subscription, preferences, signal);
    await port.removeSubscription(endpoint, signal);
    expect(mocks.request.mock.calls[0]?.[1]).toMatchObject({
      method: "PUT",
      expectedUserId: scope.userId,
      body: { subscription, preferences },
      signal,
    });
    expect(mocks.request.mock.calls[1]?.[1]).toMatchObject({
      method: "DELETE",
      expectedUserId: scope.userId,
      body: { endpoint },
      signal,
    });
  });
  it("recusa sessão cancelada, identidade vazia e mutação de outra empresa", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      createPushService("", scope.companyId).getStatus(null, new AbortController().signal),
    ).rejects.toThrow();
    const port = createPushService(scope.userId, scope.companyId).createPort(key);
    await expect(port.removeSubscription(endpoint, controller.signal)).rejects.toThrow();
    expect(mocks.request).not.toHaveBeenCalled();
    mocks.request.mockResolvedValue({ ...scope, companyId: "company-b", ok: true });
    await expect(
      port.saveSubscription(subscription, preferences, new AbortController().signal),
    ).rejects.toThrow();
  });
  it("traduz conflito de titularidade para renovação", async () => {
    mocks.request.mockRejectedValue({ kind: "conflict", status: 409 });
    const port = createPushService(scope.userId, scope.companyId).createPort(key);
    await expect(
      port.saveSubscription(subscription, preferences, new AbortController().signal),
    ).rejects.toThrow("Inscrição pertence a outra identidade.");
  });
});
