import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const useAuthMock = vi.hoisted(() => vi.fn());

vi.mock("../src/hooks/use-auth", () => ({
  useAuth: useAuthMock,
}));

import { PermissionGate } from "../src/components/auth/PermissionGate";

describe("PermissionGate", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("expõe o fallback de carregamento sem liberar o conteúdo antes da autorização", () => {
    useAuthMock.mockReturnValue({ loading: true, isAdmin: false, permissions: [] });

    render(
      <PermissionGate
        permission="settings.view"
        loadingFallback={<p role="status">Validando sessão</p>}
        fallback={<p>Sem permissão</p>}
      >
        <p>Conteúdo protegido</p>
      </PermissionGate>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Validando sessão");
    expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
    expect(screen.queryByText("Sem permissão")).not.toBeInTheDocument();
  });

  it("mantém deny-by-default quando a sessão não possui a permissão", () => {
    useAuthMock.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: false,
      isAdmin: false,
      permissions: [],
    });

    render(
      <PermissionGate permission="settings.view" fallback={<p>Sem permissão</p>}>
        <p>Conteúdo protegido</p>
      </PermissionGate>,
    );

    expect(screen.getByText("Sem permissão")).toBeInTheDocument();
    expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
  });

  it("libera o conteúdo somente para a permissão concedida ou administrador", () => {
    useAuthMock.mockReturnValue({
      loading: false,
      isAdmin: false,
      permissions: ["settings.view"],
    });

    render(
      <PermissionGate permission="settings.view" fallback={<p>Sem permissão</p>}>
        <p>Conteúdo protegido</p>
      </PermissionGate>,
    );

    expect(screen.getByText("Conteúdo protegido")).toBeInTheDocument();
    expect(screen.queryByText("Sem permissão")).not.toBeInTheDocument();
  });

  it("distingue falha de autorização de usuário sem permissão", () => {
    useAuthMock.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      hasProfileError: true,
      isAdmin: false,
      permissions: [],
    });

    render(
      <PermissionGate
        permission="settings.view"
        errorFallback={<p role="alert">Falha ao validar</p>}
        fallback={<p>Sem permissão</p>}
      >
        <p>Conteúdo protegido</p>
      </PermissionGate>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Falha ao validar");
    expect(screen.queryByText("Sem permissão")).not.toBeInTheDocument();
    expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
  });

  it("oferece recuperação quando não há sessão autenticada", () => {
    useAuthMock.mockReturnValue({
      loading: false,
      isAuthenticated: false,
      hasProfileError: false,
      isAdmin: false,
      permissions: [],
    });

    render(
      <PermissionGate
        permission="settings.view"
        requireAuthenticated
        unauthenticatedFallback={<a href="/auth/login">Ir para o login</a>}
        fallback={<p>Sem permissão</p>}
      >
        <p>Conteúdo protegido</p>
      </PermissionGate>,
    );

    expect(screen.getByRole("link", { name: "Ir para o login" })).toHaveAttribute(
      "href",
      "/auth/login",
    );
    expect(screen.queryByText("Sem permissão")).not.toBeInTheDocument();
  });
});
