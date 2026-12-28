import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AutosViewer } from "../src/modules/legal-process/components/AutosViewer";

describe("FE-16-02 visualizador de autos", () => {
  afterEach(() => {
    cleanup();
  });

  it("expõe explicitamente a indisponibilidade do contrato sem inventar páginas ou referências", () => {
    render(<AutosViewer processId="processo-sintetico" />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Ainda não é possível abrir as páginas dos autos",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nenhuma página ou referência foi carregada",
    );
    expect(screen.getByText("Referências")).toBeInTheDocument();
    expect(screen.getByText(/aparecerão após a validação das citações/)).toBeInTheDocument();
  });

  it("não apresenta controles de paginação, revisão ou zoom como operacionais sem documento", () => {
    render(<AutosViewer processId="processo-sintetico" />);

    expect(
      screen.queryByRole("button", {
        name: /anterior|próxima|revisar página|aumentar zoom|reduzir zoom/i,
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Página \d+ de \d+/)).not.toBeInTheDocument();
  });
});
