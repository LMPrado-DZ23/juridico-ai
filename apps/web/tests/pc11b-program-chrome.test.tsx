import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    activeOptions: _activeOptions,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; activeOptions?: unknown }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

import { PcProgramHeader } from "../src/components/legal-visual/PcProgramHeader";
import { MainLandmarkContext } from "../src/components/layout/main-landmark-context";
import { PcProgramShell } from "../src/components/legal-visual/PcProgramShell";
import {
  PcProgramNavigation,
  type PcProgramNavigationGroup,
} from "../src/components/legal-visual/PcProgramNavigation";

afterEach(cleanup);

describe("navegação recebida já autorizada", () => {
  const groups = [
    {
      id: "casos",
      label: "Casos",
      items: [
        { id: "lista", label: "Processos", to: "/processos" },
        { id: "docs", label: "Documentos", to: "/documentos" },
      ],
    },
    { id: "vazio", label: "Grupo sem itens permitidos", items: [] },
  ] satisfies PcProgramNavigationGroup[];

  it("destaca o ancestral sem anunciar uma página diferente como atual", () => {
    render(<PcProgramNavigation groups={groups} activePath="/processos/123" />);
    expect(screen.getByRole("navigation", { name: "Navegação do programa" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Processos" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Processos" })).toHaveClass("bg-accent");
    expect(screen.getByRole("link", { name: "Processos" })).toHaveAttribute("href", "/processos");
    expect(screen.getByRole("link", { name: "Documentos" })).not.toHaveAttribute("aria-current");
    expect(screen.queryByText("Grupo sem itens permitidos")).not.toBeInTheDocument();
  });
  it("marca a página exata", () => {
    render(<PcProgramNavigation groups={groups} activePath="/processos" />);
    expect(screen.getByRole("link", { name: "Processos" })).toHaveAttribute("aria-current", "page");
  });

  it("não cria opções ausentes no conjunto recebido", () => {
    render(<PcProgramNavigation groups={[]} activePath="/processos" />);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
  it("seleciona apenas o destino mais específico e respeita limites de segmento", () => {
    render(
      <PcProgramNavigation
        groups={[
          {
            id: "g",
            label: "Casos",
            items: [
              { id: "raiz", label: "Configurações", to: "/configuracoes" },
              { id: "detalhe", label: "MCP", to: "/configuracoes/mcp" },
              { id: "outro", label: "Processos", to: "/processos" },
            ],
          },
        ]}
        activePath="/configuracoes/mcp/detalhe"
      />,
    );
    expect(screen.getByRole("link", { name: "MCP" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "MCP" })).toHaveClass("bg-accent");
    expect(screen.getByRole("link", { name: "Configurações" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Processos" })).not.toHaveAttribute("aria-current");
  });
});

describe("landmark da composição", () => {
  const shell = (
    <PcProgramShell
      header={{ organization: "Escritório", user: "Advogada", connection: "unknown" }}
      navigation={{ groups: [], activePath: "/" }}
    >
      <h1>Programa</h1>
    </PcProgramShell>
  );

  it("fornece um único conteúdo principal quando usado sozinho", () => {
    render(shell);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("heading", { name: "Programa" }),
    );
  });

  it("reutiliza o conteúdo principal do layout externo", () => {
    render(
      <main>
        <MainLandmarkContext.Provider value>{shell}</MainLandmarkContext.Provider>
      </main>,
    );
    expect(screen.getAllByRole("main")).toHaveLength(1);
  });
});

describe("cabeçalho com estado real recebido", () => {
  it.each([
    ["online", "Conexão disponível"],
    ["offline", "Sem conexão"],
    ["unknown", "Conexão não verificada"],
  ] as const)("apresenta estado %s com texto", (connection, label) => {
    render(
      <PcProgramHeader
        organization="Escritório recebido"
        user="Advogada recebida"
        connection={connection}
      />,
    );
    expect(screen.getByRole("banner")).toHaveTextContent(label);
    expect(screen.getByRole("banner")).toHaveTextContent("Escritório recebido");
    expect(screen.getByRole("banner").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });

  it("pesquisa apenas ao receber callback real, sem enviar consulta vazia", () => {
    const onSearch = vi.fn();
    render(
      <PcProgramHeader
        organization="Escritório"
        user="Advogada"
        connection="unknown"
        onSearch={onSearch}
      />,
    );
    const input = screen.getByRole("searchbox", { name: "Buscar no programa" });
    fireEvent.change(input, { target: { value: "  prazo  " } });
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("prazo");
    expect(input).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("renderiza informações de cópia e perfil somente quando recebidas", () => {
    render(
      <PcProgramHeader
        organization="Escritório"
        user="Advogada"
        connection="unknown"
        backupLabel="Cópia informada pelo programa"
        profile={<button>Perfil recebido</button>}
      />,
    );
    expect(screen.getByText("Cópia informada pelo programa")).toBeVisible();
    expect(screen.getByRole("button", { name: "Perfil recebido" })).toBeVisible();
  });
});
