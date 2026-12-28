import { cleanup, fireEvent, render, within, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarLayout } from "@/components/layout/SidebarLayout";

const screen = within(document.body);

const state = vi.hoisted(() => ({
  mobile: false,
  admin: true,
  permissions: [] as string[],
  navigate: vi.fn(),
  pathname: "/dashboard",
  company: "empresa-a",
}));

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => state.mobile }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "synthetic" },
    profile: {
      id: "synthetic",
      company_id: state.company,
      full_name: "Pessoa Teste",
      role: { name: "ADMIN" },
    },
    isAuthenticated: true,
    permissions: state.permissions,
    loading: false,
    isAdmin: state.admin,
  }),
}));
vi.mock("@/hooks/use-feature-flags", () => ({ useFeatureFlags: () => ({ data: {} }) }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ clear: vi.fn() }) }));
vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: state.pathname }),
  useNavigate: () => state.navigate,
  Link: ({
    to,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/feedback/OfflineBanner", () => ({ OfflineBanner: () => null }));
vi.mock("@/components/layout/GlobalProcessSearchResults", () => ({
  GlobalProcessSearchResults: ({ query }: { query: string }) => (
    <p data-testid="busca-processos">{query}</p>
  ),
}));
vi.mock("@/services/auth/legacy-logout", () => ({ logoutLegacySession: vi.fn() }));

beforeEach(() => {
  state.mobile = false;
  state.admin = true;
  state.permissions = [];
  state.pathname = "/dashboard";
  state.company = "empresa-a";
  state.navigate.mockClear();
});
afterEach(cleanup);

describe("acessibilidade responsiva do layout interno", () => {
  it("transfere o foco entre os controles do menu desktop sem roubá-lo em outras renderizações", async () => {
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    const collapse = screen.getByRole("button", { name: "Recolher menu lateral" });
    collapse.focus();
    fireEvent.click(collapse);
    const expand = screen.getByRole("button", { name: "Expandir menu lateral" });
    await waitFor(() => expect(document.activeElement).toBe(expand));
    fireEvent.click(expand);
    const newCollapse = screen.getByRole("button", { name: "Recolher menu lateral" });
    await waitFor(() => expect(document.activeElement).toBe(newCollapse));
    const link = screen.getByRole("link", { name: "Processos" });
    link.focus();
    view.rerender(<SidebarLayout>Conteúdo atualizado</SidebarLayout>);
    expect(document.activeElement).toBe(link);
  });

  it("oferece salto ao conteúdo e nomes aos links recolhidos", () => {
    render(
      <SidebarLayout>
        <h1>Conteúdo</h1>
      </SidebarLayout>,
    );
    expect(
      screen.getByRole("link", { name: "Pular para o conteúdo principal" }).getAttribute("href"),
    ).toBe("#conteudo-principal");
    expect(screen.getByRole("main").id).toBe("conteudo-principal");
    fireEvent.click(screen.getByRole("button", { name: "Recolher menu lateral" }));
    expect(screen.getByRole("link", { name: "Processos" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Visão geral" }).getAttribute("aria-current")).toBe(
      "page",
    );
    fireEvent.click(screen.getByRole("button", { name: "Expandir menu lateral" }));
    expect(screen.getByRole("button", { name: "Recolher menu lateral" })).toBeTruthy();
  });

  it("identifica o diálogo móvel, fecha ao selecionar e mantém busca disponível", () => {
    state.mobile = true;
    render(
      <SidebarLayout>
        <h1>Conteúdo</h1>
      </SidebarLayout>,
    );
    const trigger = screen.getByRole("button", { name: "Abrir menu de navegação" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Menu de navegação" })).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Processos" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Buscar páginas/ }));
    const search = screen.getByRole("searchbox", { name: "Buscar páginas e processos" });
    fireEvent.change(search, { target: { value: "processos" } });
    fireEvent.click(screen.getByRole("button", { name: "Processos" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/processos" });
  });

  it("fecha o diálogo com Escape e ao mudar para desktop", async () => {
    state.mobile = true;
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de navegação" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu de navegação" }));
    state.mobile = false;
    view.rerender(<SidebarLayout>Conteudo atualizado</SidebarLayout>);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("navigation", { name: "Menu principal" })).toBeTruthy();
  });
});
describe("regressões de navegação acessível W1", () => {
  it("limpa a busca ao trocar de empresa e exige permissão para consultar processos", () => {
    state.admin = false;
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    fireEvent.click(screen.getByRole("button", { name: /Buscar páginas/ }));
    expect(screen.queryByTestId("busca-processos")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar páginas e processos" }), {
      target: { value: "processo anterior" },
    });
    state.permissions = ["process.view"];
    view.rerender(<SidebarLayout>Conteúdo atualizado</SidebarLayout>);
    expect(screen.getByTestId("busca-processos").textContent).toBe("processo anterior");
    state.permissions = [];
    view.rerender(<SidebarLayout>Permissão removida</SidebarLayout>);
    expect(screen.queryByTestId("busca-processos")).toBeNull();
    state.permissions = ["process.view"];
    view.rerender(<SidebarLayout>Permissão restaurada</SidebarLayout>);
    state.company = "empresa-b";
    view.rerender(<SidebarLayout>Nova empresa</SidebarLayout>);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Buscar páginas/ }));
    expect(
      (screen.getByRole("searchbox", { name: "Buscar páginas e processos" }) as HTMLInputElement)
        .value,
    ).toBe("");
  });

  it("restaura o foco ao fechar a busca pelo teclado", async () => {
    render(<SidebarLayout>Conteúdo</SidebarLayout>);
    const trigger = screen.getByRole("button", { name: /Buscar páginas/ });
    trigger.focus();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("searchbox", { name: "Buscar páginas e processos" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("preserva o foco e o nó da navegação ao digitar na busca", () => {
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    const link = screen.getByRole("link", { name: "Processos" });
    link.focus();
    view.rerender(<SidebarLayout>Conteúdo atualizado</SidebarLayout>);
    expect(screen.getByRole("link", { name: "Processos" })).toBe(link);
    expect(document.activeElement).toBe(link);
    fireEvent.click(screen.getByRole("button", { name: /Buscar páginas/ }));
    const search = screen.getByRole("searchbox", { name: "Buscar páginas e processos" });
    search.focus();
    fireEvent.change(search, { target: { value: "processos" } });
    expect(link.isConnected).toBe(true);
    expect(screen.getByRole("button", { name: "Processos" })).toBeTruthy();
    expect(document.activeElement).toBe(search);
  });
  it("marca somente rotas completas ou descendentes por segmento", () => {
    state.pathname = "/processos/123";
    const view = render(<SidebarLayout>Conteúdo</SidebarLayout>);
    expect(screen.getByRole("link", { name: "Processos" }).getAttribute("aria-current")).toBe(
      "page",
    );
    state.pathname = "/processos-arquivados";
    view.rerender(<SidebarLayout>Conteúdo atualizado</SidebarLayout>);
    expect(screen.getByRole("link", { name: "Processos" }).hasAttribute("aria-current")).toBe(
      false,
    );
  });
  it("não navega pela busca para itens negados e respeita permissões alternativas", () => {
    state.admin = false;
    state.permissions = ["document.view"];
    render(<SidebarLayout>Conteúdo</SidebarLayout>);
    expect(screen.queryByRole("link", { name: "Processos" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Buscar páginas/ }));
    const search = screen.getByRole("searchbox", { name: "Buscar páginas e processos" });
    fireEvent.change(search, { target: { value: "processos" } });
    expect(screen.queryByRole("button", { name: "Processos" })).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Nenhuma página");
    expect(state.navigate).not.toHaveBeenCalled();
    fireEvent.change(search, { target: { value: "peca" } });
    fireEvent.click(screen.getByRole("button", { name: "Peças jurídicas" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/pecas-juridicas" });
  });
});

it("nao devolve o foco ao acionador depois de navegar pela busca", async () => {
  render(<SidebarLayout>Conteudo</SidebarLayout>);
  const trigger = screen.getByRole("button", { name: /Buscar páginas/ });
  trigger.focus();
  fireEvent.click(trigger);
  fireEvent.change(screen.getByRole("searchbox", { name: "Buscar páginas e processos" }), {
    target: { value: "processos" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Processos" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(state.navigate).toHaveBeenCalledWith({ to: "/processos" });
  expect(document.activeElement).not.toBe(trigger);
});
