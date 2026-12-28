import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DraftVersionComparison,
  type ComparedDraftVersion,
} from "@/modules/legal-documents/components/DraftVersionComparison";

afterEach(cleanup);

function version(number: number, content: string, draftId = "minuta-a"): ComparedDraftVersion {
  return { id: "versao-" + number, draft_id: draftId, version: number, content };
}

describe("comparação de versões da minuta", () => {
  it("identifica inclusões e remoções em texto, preservando a ordem", () => {
    render(
      <DraftVersionComparison
        previous={version(1, "Introdução\nPedido anterior\nFinal")}
        current={version(2, "Introdução\nPedido novo\nFinal")}
      />,
    );
    const region = screen.getByRole("region", { name: "Comparar versões" });
    expect(within(region).getByText("Versão 1 e versão 2.")).toBeTruthy();
    expect(within(region).getByText("Removido na versão 2:")).toBeTruthy();
    expect(within(region).getByText("Adicionado na versão 2:")).toBeTruthy();
    expect(within(region).getByText("Pedido anterior").tagName).toBe("DEL");
    expect(within(region).getByText("Pedido novo").tagName).toBe("INS");
    expect(within(region).getByText("Introdução")).toBeTruthy();
    expect(within(region).getByText("Final")).toBeTruthy();
  });

  it("informa quando os textos são iguais e permite lê-los", () => {
    render(<DraftVersionComparison previous={version(1, "Texto")} current={version(2, "Texto")} />);
    expect(screen.getByRole("status").textContent).toContain("iguais");
    expect(screen.getByText("Texto")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Diferenças entre versões" })).toBeNull();
  });

  it("recusa versões de minutas diferentes ou a mesma versão", () => {
    const { rerender } = render(
      <DraftVersionComparison previous={version(1, "A")} current={version(2, "B", "minuta-b")} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("mesma minuta");
    expect(screen.queryByText("B")).toBeNull();
    rerender(<DraftVersionComparison previous={version(1, "A")} current={version(1, "B")} />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("preserva linhas vazias e exibe textos completos quando o limite é excedido", () => {
    const { rerender } = render(
      <DraftVersionComparison previous={version(1, "A\n")} current={version(2, "A\nB")} />,
    );
    expect(screen.getByText("(linha vazia)")).toBeTruthy();
    const many = Array.from({ length: 250 }, (_, i) => "Linha " + i).join("\n");
    rerender(<DraftVersionComparison previous={version(1, many)} current={version(2, many + "\nFim")} />);
    expect(screen.getByRole("status").textContent).toContain("extensos");
    expect(screen.getByRole("heading", { name: "Versão 1" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Versão 2" })).toBeTruthy();
  });
});
