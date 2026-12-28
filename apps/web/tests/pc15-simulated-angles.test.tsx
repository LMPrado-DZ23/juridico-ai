import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SimulatedAnglesView } from "../src/modules/legal-process/components/SimulatedAnglesView";

describe("Visões jurídicas simuladas", () => {
  it("identifica a simulação e permite navegar entre visões", () => {
    render(
      <SimulatedAnglesView
        angles={[
          {
            id: "a",
            titulo: "Perspectiva A",
            perspectiva: "Cenário fictício A",
            argumentos: ["Argumento A"],
          },
          {
            id: "b",
            titulo: "Perspectiva B",
            perspectiva: "Cenário fictício B",
            argumentos: ["Argumento B"],
            referencias: ["Referência fictícia"],
          },
        ]}
      />,
    );
    expect(screen.getByText(/conteúdo simulado/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Perspectiva A", pressed: true })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Perspectiva B" }));
    expect(screen.getByRole("button", { name: "Perspectiva B", pressed: true })).toBeTruthy();
    expect(screen.getByText("Argumento B")).toBeTruthy();
    expect(screen.getByText("Referência fictícia")).toBeTruthy();
    expect(screen.queryByText("Argumento A")).toBeNull();
  });

  it("informa ausência de visões", () => {
    render(<SimulatedAnglesView angles={[]} />);
    expect(screen.getByText(/nenhuma visão simulada disponível/i)).toBeTruthy();
  });

  it("não inventa referências ausentes", () => {
    render(
      <SimulatedAnglesView
        angles={[{ id: "a", titulo: "Visão", perspectiva: "Exemplo fictício", argumentos: [] }]}
      />,
    );
    expect(screen.getByText("Nenhuma referência informada.")).toBeTruthy();
    expect(screen.getByText("Nenhum argumento informado.")).toBeTruthy();
  });
});
