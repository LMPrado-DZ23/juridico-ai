import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FolioReference,
  isValidFolioReference,
} from "../src/components/legal-visual/FolioReference";
import { PageState, type PageStateKind } from "../src/components/legal-visual/PageState";
import { SemanticSeal } from "../src/components/legal-visual/SemanticSeal";
import { CitationStateSchema } from "@dz23/contracts";
import { ShieldCheck as TestIcon } from "lucide-react";

const reference = {
  id: "referencia-sintetica",
  versao: "v1",
  pagina: 41,
  inicio: 0,
  fim: 12,
  trecho: "Exemplo",
};
afterEach(cleanup);

describe("etiqueta de folha", () => {
  it.each([
    null,
    undefined,
    "folha",
    [],
    {},
    ...["id", "versao", "pagina", "inicio", "fim", "trecho"].map((key) =>
      Object.fromEntries(Object.entries(reference).filter(([name]) => name !== key)),
    ),
    { ...reference, id: 42 },
    { ...reference, versao: null },
    { ...reference, trecho: null },
    { ...reference, trecho: "" },
    { ...reference, trecho: "  " },
    ...[NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1, 1.5].flatMap((value) =>
      ["pagina", "inicio", "fim"].map((key) => ({ ...reference, [key]: value })),
    ),
  ])("recusa entrada malformada %j sem abrir", (value) => {
    const open = vi.fn();
    expect(isValidFolioReference(value)).toBe(false);
    render(<FolioReference reference={value} access={{ kind: "authorized", open }} />);
    expect(screen.getByText("Referência de folha inválida")).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();
  });
  it("abre a referência exata apenas com acesso fornecido", () => {
    const open = vi.fn();
    render(<FolioReference reference={reference} access={{ kind: "authorized", open }} />);
    const button = screen.getByRole("button", { name: "Abrir fls. 41 dos autos" });
    expect(button).toHaveTextContent("fls. 41");
    fireEvent.click(button);
    expect(open).toHaveBeenCalledExactlyOnceWith(reference);
  });
  it.each(["forbidden", "unavailable"] as const)("não oferece navegação em %s", (kind) => {
    render(<FolioReference reference={reference} access={{ kind }} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText(/fls\. 41/)).toBeVisible();
  });
  it.each([
    { pagina: 0 },
    { pagina: 1.5 },
    { versao: " " },
    { fim: 0 },
    { inicio: -1 },
    { id: "" },
  ])("recusa referência inválida %j", (change) => {
    const invalid = { ...reference, ...change };
    const open = vi.fn();
    expect(isValidFolioReference(invalid)).toBe(false);
    render(<FolioReference reference={invalid} access={{ kind: "authorized", open }} />);
    expect(screen.getByText("Referência de folha inválida")).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();
  });
});

describe("selo e estado de página", () => {
  it("mostra estado indisponível para resposta inesperada", () => {
    render(<SemanticSeal state={"ESTADO DESCONHECIDO" as never} />);
    expect(screen.getByText("Estado indisponível")).toBeVisible();
  });
  it.each(CitationStateSchema.options)("apresenta %s em texto", (state) => {
    const { container } = render(<SemanticSeal state={state} />);
    expect(screen.getByText(state)).toBeVisible();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  const kinds: PageStateKind[] = [
    "loading",
    "empty",
    "error",
    "offline",
    "forbidden",
    "expired",
    "partial",
  ];
  it.each(kinds)("anuncia %s e executa somente a ação fornecida", (kind) => {
    const run = vi.fn();
    render(
      <PageState kind={kind} title="Estado de exemplo" action={{ label: "Tentar novamente", run }}>
        Mensagem
      </PageState>,
    );
    const region = screen.getByRole(kind === "error" || kind === "expired" ? "alert" : "status");
    expect(region).toHaveTextContent("Mensagem");
    expect(region.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(region.querySelector("button")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(run).toHaveBeenCalledOnce();
  });
  it("omite ação sem função", () => {
    render(<PageState kind="empty" title="Nenhum caso" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("não presume que a ação é uma atualização e aceita ícone explícito", () => {
    const run = vi.fn();
    const { container, rerender } = render(
      <PageState kind="forbidden" title="Sem acesso" action={{ label: "Pedir acesso", run }} />,
    );
    expect(screen.getByRole("button", { name: "Pedir acesso" }).querySelector("svg")).toBeNull();
    rerender(
      <PageState
        kind="forbidden"
        title="Sem acesso"
        action={{ label: "Pedir acesso", run, icon: TestIcon }}
      />,
    );
    expect(container.querySelector("button svg")).toHaveAttribute("aria-hidden", "true");
  });
});
