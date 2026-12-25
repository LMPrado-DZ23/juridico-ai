import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  loading: false,
  isAuthenticated: false,
  hasProfileError: false,
  profile: { id: "synthetic-user", full_name: "Nome sintético", email: "teste@example.test" },
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => auth }));
vi.mock("@/modules/profile/ProfileEditor", () => ({
  ProfileEditor: ({ fullName }: { fullName?: string }) => <div>{fullName}</div>,
}));
vi.mock("@/modules/notifications/PushPreferences", () => ({ PushPreferences: () => null }));

import { Route } from "@/routes/perfil";

const ProfilePage = (Route as unknown as { options: { component: React.ComponentType } }).options
  .component;

afterEach(() => {
  cleanup();
  auth.loading = false;
  auth.isAuthenticated = false;
  auth.hasProfileError = false;
});

describe("acesso ao próprio perfil", () => {
  it("não exibe o perfil enquanto a sessão é validada", () => {
    auth.loading = true;
    render(<ProfilePage />);
    expect(screen.getByRole("status").textContent).toContain("Validando");
    expect(screen.queryByText("Nome sintético")).toBeNull();
  });

  it.each([false, true])(
    "bloqueia acesso sem sessão ou com erro de perfil (%s)",
    (authenticated) => {
      auth.isAuthenticated = authenticated;
      auth.hasProfileError = authenticated;
      render(<ProfilePage />);
      expect(screen.getByRole("alert").textContent).toContain("sessão válida");
      expect(screen.queryByText("Nome sintético")).toBeNull();
    },
  );

  it("exibe o perfil somente com sessão confirmada", () => {
    auth.isAuthenticated = true;
    render(<ProfilePage />);
    expect(screen.getByText("Nome sintético")).toBeTruthy();
  });
});
