import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsPage } from "@/modules/settings/pages/SettingsPage";

afterEach(cleanup);

const mocks = vi.hoisted(() => ({ auth: vi.fn(), online: vi.fn() }));
vi.mock("@/hooks/use-auth", () => ({ useAuth: mocks.auth }));
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: mocks.online }));
vi.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: unknown) => options,
}));

describe("FE-12-03 ordem dos hooks de configurações", () => {
  it("transita entre carregamento, ausência de perfil e sessão sem quebrar a ordem", () => {
    mocks.online.mockReturnValue(true);
    mocks.auth.mockReturnValue({ loading: true, profile: null });
    const { rerender } = render(<SettingsPage />);
    mocks.auth.mockReturnValue({ loading: false, profile: null });
    rerender(<SettingsPage />);
    mocks.auth.mockReturnValue({ loading: false, profile: { id: "perfil-sintetico" } });
    rerender(<SettingsPage />);
    expect(screen.getByRole("heading", { name: "Configurações" })).toBeTruthy();
    mocks.auth.mockReturnValue({ loading: true, profile: null });
    rerender(<SettingsPage />);
    mocks.auth.mockReturnValue({ loading: false, profile: { id: "perfil-sintetico" } });
    rerender(<SettingsPage />);
    expect(screen.getByText("Administração indisponível neste ambiente")).toBeTruthy();
  });
});

describe("FE-12-02 estados administrativos sem contrato", () => {
  it("informa ausência de dados e conexão sem apresentar usuários fictícios", () => {
    mocks.online.mockReturnValue(false);
    mocks.auth.mockReturnValue({ loading: false, profile: { id: "perfil-sintetico" } });
    render(<SettingsPage />);
    expect(screen.getByText("Sem conexão · alterações pausadas")).toBeTruthy();
    expect(screen.getByText("Administração indisponível neste ambiente")).toBeTruthy();
    expect(screen.getByText(/Nenhum usuário foi carregado/)).toBeTruthy();
    expect(screen.getByText("Dados de assentos indisponíveis")).toBeTruthy();
  });
});
