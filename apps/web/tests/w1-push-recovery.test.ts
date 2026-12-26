import { afterEach, describe, expect, it, vi } from "vitest";
import {
  disablePush,
  finishPushRemoval,
  PushBusyError,
  PushRemovalPending,
  PushUncertainError,
  type PushPort,
} from "@/modules/notifications/push";

function setup() {
  const unsubscribe = vi.fn().mockResolvedValue(true);
  const subscription = { endpoint: "https://push.example.test/synthetic", unsubscribe };
  const getSubscription = vi.fn().mockResolvedValue(subscription);
  const locks = {
    request: vi.fn(
      async (
        _name: string,
        _options: unknown,
        callback: (lock: object | null) => Promise<unknown>,
      ) => callback({}),
    ),
  };
  const navigatorState = {
    onLine: true,
    locks,
    serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription } }) },
  };
  vi.stubGlobal("navigator", navigatorState);
  const port: PushPort = {
    publicVapidKey: "",
    saveSubscription: vi.fn(),
    removeSubscription: vi.fn().mockResolvedValue(undefined),
  };
  return {
    port,
    unsubscribe,
    subscription,
    getSubscription,
    locks,
    navigatorState,
    signal: new AbortController().signal,
  };
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("recuperação de push", () => {
  it("bloqueia a remoção remota offline", async () => {
    const s = setup();
    s.navigatorState.onLine = false;
    await expect(disablePush(s.port, s.signal)).rejects.toThrow();
    expect(s.port.removeSubscription).not.toHaveBeenCalled();
    expect(s.unsubscribe).not.toHaveBeenCalled();
  });
  it("permite concluir somente a remoção local após confirmação remota", async () => {
    const s = setup();
    s.unsubscribe.mockResolvedValueOnce(false);
    await expect(disablePush(s.port, s.signal)).rejects.toMatchObject({
      endpoint: s.subscription.endpoint,
    });
    s.navigatorState.onLine = false;
    await finishPushRemoval(s.subscription.endpoint, s.signal);
    expect(s.port.removeSubscription).toHaveBeenCalledOnce();
    expect(s.unsubscribe).toHaveBeenCalledTimes(2);
  });
  it("não remove inscrição diferente durante a recuperação", async () => {
    const s = setup();
    s.getSubscription.mockResolvedValue({
      ...s.subscription,
      endpoint: "https://push.example.test/other",
    });
    await expect(finishPushRemoval(s.subscription.endpoint, s.signal)).rejects.toThrow();
    expect(s.unsubscribe).not.toHaveBeenCalled();
  });
  it("bloqueia operação quando outra aba detém o lock", async () => {
    const s = setup();
    s.locks.request.mockImplementation(async (_name, _options, callback) => callback(null));
    await expect(disablePush(s.port, s.signal)).rejects.toBeInstanceOf(PushBusyError);
    expect(s.port.removeSubscription).not.toHaveBeenCalled();
  });
  it("não declara remoção quando falta inscrição local", async () => {
    const s = setup();
    s.getSubscription.mockResolvedValue(null);
    await expect(disablePush(s.port, s.signal)).rejects.toBeInstanceOf(PushUncertainError);
    expect(s.port.removeSubscription).not.toHaveBeenCalled();
  });
  it("distingue confirmação remota de falha local", async () => {
    const s = setup();
    s.unsubscribe.mockRejectedValueOnce(new Error("falha local"));
    await expect(disablePush(s.port, s.signal)).rejects.toBeInstanceOf(PushRemovalPending);
  });
  it("não remove a inscrição local após timeout remoto", async () => {
    vi.useFakeTimers();
    const s = setup();
    vi.mocked(s.port.removeSubscription).mockReturnValue(new Promise(() => {}));
    const result = expect(disablePush(s.port, s.signal)).rejects.toBeInstanceOf(PushUncertainError);
    await vi.advanceTimersByTimeAsync(15_000);
    await result;
    expect(s.unsubscribe).not.toHaveBeenCalled();
  });
});
