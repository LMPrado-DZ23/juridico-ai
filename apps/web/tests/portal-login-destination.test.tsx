import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortalRouteGuard } from "@/modules/crm/components/PortalRouteGuard";
import {
  isSafeLoginDestination,
  rememberLoginDestination,
  takeLoginDestination,
} from "@/services/auth/login-destination";

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ loading: false, isAuthenticated: false, verificationUnavailable: false }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        props.onClick?.(event);
      }}
    />
  ),
}));

afterEach(() => {
  cleanup();
  rememberLoginDestination(undefined);
  window.history.replaceState(null, "", "/");
});

describe("retorno ao portal após login", () => {
  it.each([
    "/portal-cliente",
    "/portal-cliente/processos",
    "/portal-cliente/documentos",
    "/portal-cliente/contratos",
    "/portal-cliente/financeiro",
    "/portal-cliente/notificacoes",
    "/portal-cliente/solicitacoes",
  ])("preserva apenas o caminho permitido %s", (path) => {
    window.history.replaceState(null, "", path + "?termo=privado#fragmento");
    render(<PortalRouteGuard>Conteúdo protegido</PortalRouteGuard>);
    expect(screen.queryByText("Conteúdo protegido")).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Ir para o login" }));
    expect(takeLoginDestination()).toBe(path);
    expect(takeLoginDestination()).toBe("/dashboard");
  });

  it.each(["/portal-cliente/externo", "/portal-cliente/%2fexterno", "//externo.test"])(
    "rejeita %s",
    (path) => expect(isSafeLoginDestination(path)).toBe(false),
  );
});
