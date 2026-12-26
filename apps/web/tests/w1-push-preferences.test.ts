import { afterEach, describe, expect, it, vi } from "vitest";
import {
  disablePush,
  enablePush,
  pushEvents,
  PushOwnershipConflict,
  PushRenewalError,
  PushUncertainError,
  type PushPreferences,
  type PushPort,
} from "@/modules/notifications/push";

const preferences = Object.fromEntries(pushEvents.map((event) => [event, true])) as PushPreferences;
const vapid = Buffer.from([4, ...Array(64).fill(0)]).toString("base64url");

function setup(previous = false) {
  const unsubscribe = vi.fn().mockResolvedValue(true);
  const subscription = {
    endpoint: "https://push.example.test/synthetic",
    options: { applicationServerKey: Uint8Array.from([4, ...Array(64).fill(0)]).buffer },
    toJSON: () => ({ endpoint: "https://push.example.test/synthetic" }),
    unsubscribe,
  };
  const subscribe = vi.fn().mockResolvedValue(subscription);
  const registration = {
    pushManager: {
      getSubscription: vi.fn().mockResolvedValue(previous ? subscription : null),
      subscribe,
    },
  };
  const requestPermission = vi.fn().mockResolvedValue("granted");
  vi.stubGlobal("window", {
    isSecureContext: true,
    PushManager: {},
    Notification: {},
    matchMedia: () => ({ matches: false }),
  });
  vi.stubGlobal("navigator", {
    onLine: true,
    locks: {
      request: async (
        _name: string,
        _options: unknown,
        callback: (lock: object) => Promise<unknown>,
      ) => callback({}),
    },
    userAgent: "test",
    platform: "test",
    serviceWorker: { getRegistration: async () => registration },
  });
  vi.stubGlobal("Notification", { requestPermission });
  const port: PushPort = {
    publicVapidKey: vapid,
    saveSubscription: vi.fn().mockResolvedValue(undefined),
    removeSubscription: vi.fn().mockResolvedValue(undefined),
  };
  return { port, subscribe, unsubscribe, requestPermission, subscription };
}

afterEach(() => vi.unstubAllGlobals());

describe("inscrição push", () => {
  it("substitui inscrição rejeitada por titularidade uma única vez", async () => {
    const { port, subscribe, unsubscribe } = setup(true);
    vi.mocked(port.saveSubscription).mockRejectedValueOnce(new PushOwnershipConflict());
    await enablePush(port, preferences, new AbortController().signal);
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(subscribe).toHaveBeenCalledOnce();
    expect(port.saveSubscription).toHaveBeenCalledTimes(2);
  });
  it("não cancela localmente quando está offline", async () => {
    const { port, unsubscribe } = setup(true);
    vi.stubGlobal("navigator", { ...navigator, onLine: false });
    await expect(disablePush(port, new AbortController().signal)).rejects.toThrow();
    expect(unsubscribe).not.toHaveBeenCalled();
  });
  it("não solicita permissão para configuração inválida", async () => {
    const { port, requestPermission } = setup();
    await expect(
      enablePush({ ...port, publicVapidKey: "!" }, preferences, new AbortController().signal),
    ).rejects.toThrow();
    expect(requestPermission).not.toHaveBeenCalled();
  });
  it("renova uma inscrição de outra chave VAPID", async () => {
    const { port, subscribe, unsubscribe, subscription } = setup(true);
    subscription.options.applicationServerKey = new Uint8Array(65).buffer;
    await enablePush(port, preferences, new AbortController().signal);
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(subscribe).toHaveBeenCalledOnce();
  });
  it("informa quando a renovação falha após remover a inscrição anterior", async () => {
    const { port, subscribe, subscription } = setup(true);
    subscription.options.applicationServerKey = new Uint8Array(65).buffer;
    subscribe.mockRejectedValueOnce(new Error("indisponível"));
    await expect(
      enablePush(port, preferences, new AbortController().signal),
    ).rejects.toBeInstanceOf(PushRenewalError);
  });
  it("preserva inscrição nova se o resultado remoto for incerto", async () => {
    const { port, unsubscribe } = setup();
    vi.mocked(port.saveSubscription).mockRejectedValueOnce(new Error("indisponível"));
    await expect(
      enablePush(port, preferences, new AbortController().signal),
    ).rejects.toBeInstanceOf(PushUncertainError);
    expect(unsubscribe).not.toHaveBeenCalled();
  });
});
