import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PushPreferences } from "@/modules/notifications/PushPreferences";
import {
  PushRemovalPending,
  pushEvents,
  type PushPreferences as Preferences,
  type PushPort,
} from "@/modules/notifications/push";

const mocks = vi.hoisted(() => ({ disable: vi.fn(), finish: vi.fn() }));
vi.mock("@/modules/notifications/push", async (original) => ({
  ...(await original<typeof import("@/modules/notifications/push")>()),
  pushCapability: () => "supported",
  disablePush: mocks.disable,
  finishPushRemoval: mocks.finish,
}));
const preferences = Object.fromEntries(pushEvents.map((event) => [event, false])) as Preferences;
const port: PushPort = {
  publicVapidKey: "",
  saveSubscription: vi.fn(),
  removeSubscription: vi.fn(),
};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("interface de recuperação push", () => {
  it("bloqueia alterações offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    render(<PushPreferences port={port} initial={{ enabled: true, preferences }} />);
    expect(screen.getByRole("button", { name: "Desativar notificações" })).toBeDisabled();
    expect(screen.getByText(/Sem conexão/)).toBeTruthy();
    expect(mocks.disable).not.toHaveBeenCalled();
  });
  it("oferece apenas a conclusão local após confirmação remota", async () => {
    mocks.disable.mockRejectedValueOnce(
      new PushRemovalPending("https://push.example.test/synthetic"),
    );
    mocks.finish.mockResolvedValueOnce(undefined);
    render(<PushPreferences port={port} initial={{ enabled: true, preferences }} />);
    fireEvent.click(screen.getByRole("button", { name: "Desativar notificações" }));
    const button = await screen.findByRole("button", { name: "Concluir remoção local" });
    expect(screen.getByText(/Remoção confirmada no servidor/)).toBeTruthy();
    fireEvent.click(button);
    await waitFor(() =>
      expect(screen.getByText("Notificações desativadas neste dispositivo.")).toBeTruthy(),
    );
    expect(mocks.disable).toHaveBeenCalledOnce();
    expect(mocks.finish).toHaveBeenCalledOnce();
  });
});
