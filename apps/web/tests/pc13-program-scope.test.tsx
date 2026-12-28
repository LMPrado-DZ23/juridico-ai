import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgramScopeBoundary } from "../src/components/layout/ProgramScopeBoundary";
import {
  filterProgramMenu,
  isInProgramScope,
  isNavigationPathActive,
  isNavigationPathCurrent,
  resolveProductSurface,
} from "../src/lib/program-scope";
import { hasRequiredPermission } from "../src/lib/permission-access";

vi.mock("@tanstack/react-router", () => ({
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

afterEach(cleanup);

describe("escopo do programa PC", () => {
  it.each(["/privacidade", "/termos", "/privacidade/", "/termos/"])(
    "mantém documento institucional público %s",
    (path) => {
      expect(isInProgramScope(path, "pc")).toBe(true);
    },
  );
  it("preserva a Web sem configuração e restringe valores desconhecidos", () => {
    expect(resolveProductSurface("pc")).toBe("pc");
    for (const value of [undefined, "web", ""]) expect(resolveProductSurface(value)).toBe("web");
    for (const value of ["PC", null, "inválido"]) expect(resolveProductSurface(value)).toBe("pc");
  });

  it.each([
    "/processos",
    "/processos/abc",
    "/documentos/",
    "/ia",
    "/debate",
    "/pecas-juridicas",
    "/aprovacoes",
    "/auditoria",
    "/ajuda",
    "/notificacoes",
  ])("mantém rota existente de lançamento %s", (path) =>
    expect(isInProgramScope(path, "pc")).toBe(true),
  );
  it.each([
    "/agenda",
    "/jurisprudencia",
    "/marketplace",
    "/whatsapp",
    "/imobiliaria",
    "/portal-cliente/processos",
    "/configuracoes/mcp",
    "/processos-antigos",
    "/processos/abc/extra",
  ])("retira rota fora do escopo %s", (path) => {
    expect(isInProgramScope(path, "pc")).toBe(false);
    expect(isInProgramScope(path, "web")).toBe(true);
  });

  it("filtra menus e grupos vazios sem alterar permissões ou a lista web", () => {
    const groups = [
      {
        group: "Operação",
        items: [
          { path: "/processos", permissions: ["process.view"] },
          { path: "/agenda", permissions: ["agenda.view"] },
        ],
      },
      { group: "Legados", items: [{ path: "/marketplace", permissions: ["marketplace.view"] }] },
    ];
    expect(filterProgramMenu(groups, "pc")).toEqual([
      { group: "Operação", items: [groups[0]!.items[0]] },
    ]);
    expect(filterProgramMenu(groups, "web")).toEqual(groups);
    expect(groups[0]!.items).toHaveLength(2);
  });

  it("não monta a tela legada ao acessar diretamente uma rota planejada", () => {
    const legacy = vi.fn(() => <div>Operação legada</div>);
    function Legacy() {
      return legacy();
    }
    render(
      <ProgramScopeBoundary pathname="/marketplace" surface="pc">
        <Legacy />
      </ProgramScopeBoundary>,
    );
    expect(screen.getByRole("heading", { name: "Em planejamento" })).toBeVisible();
    expect(legacy).not.toHaveBeenCalled();
    expect(screen.queryByText("Operação legada")).not.toBeInTheDocument();
  });

  it("mantém um único conteúdo principal ao apresentar uma área planejada", () => {
    render(
      <main>
        <ProgramScopeBoundary pathname="/marketplace" surface="pc">
          <div>Conteúdo legado</div>
        </ProgramScopeBoundary>
      </main>,
    );
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Em planejamento" })).toBeVisible();
  });

  it("mantém o plano disponível na Web e fora do menu da superfície PC", () => {
    expect(isInProgramScope("/configuracoes/planos", "web")).toBe(true);
    expect(isInProgramScope("/configuracoes/planos", "pc")).toBe(false);
  });

  it("mantém o portal fora do menu PC e disponível na Web", () => {
    const portal = [{ group: "Portal do cliente", items: [{ path: "/portal-cliente/processos" }] }];
    expect(filterProgramMenu(portal, "pc")).toEqual([]);
    expect(filterProgramMenu(portal, "web")).toEqual(portal);
  });

  it.each([
    ["/processos", "/processos", true],
    ["/processos/123", "/processos", true],
    ["/processos/", "/processos", true],
    ["/processos-antigos", "/processos", false],
    ["/", "/", true],
    ["/processos", "/", false],
  ])("destaca apenas o caminho e seus descendentes %s", (path, destination, expected) => {
    expect(isNavigationPathActive(path, destination)).toBe(expected);
  });

  it("distingue página atual de seção ativa", () => {
    expect(isNavigationPathCurrent("/processos/123", "/processos")).toBe(false);
    expect(isNavigationPathCurrent("/processos/", "/processos")).toBe(true);
    expect(isNavigationPathCurrent("/", "/")).toBe(true);
  });

  it("preserva a superfície web e a rota PC permitida", () => {
    const { rerender } = render(
      <ProgramScopeBoundary pathname="/marketplace" surface="web">
        <div>Conteúdo existente</div>
      </ProgramScopeBoundary>,
    );
    expect(screen.getByText("Conteúdo existente")).toBeVisible();
    rerender(
      <ProgramScopeBoundary pathname="/processos" surface="pc">
        <div>Casos</div>
      </ProgramScopeBoundary>,
    );
    expect(screen.getByText("Casos")).toBeVisible();
  });

  it("mantém a regra compartilhada de permissão para busca e guarda", () => {
    expect(hasRequiredPermission([], false, "process.view")).toBe(false);
    expect(hasRequiredPermission(["process.view"], false, ["process.view", "other"])).toBe(true);
    expect(hasRequiredPermission(["process.view"], false, ["process.view", "other"], true)).toBe(
      false,
    );
    expect(hasRequiredPermission([], true, "process.view")).toBe(true);
  });
});
