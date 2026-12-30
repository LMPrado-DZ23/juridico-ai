import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SofiaEnterpriseCentral } from "@/modules/ai/components/SofiaEnterpriseCentral";
import SofiaPage from "@/modules/ai/pages/SofiaPage";

afterEach(cleanup);

describe("FE-14 estados indisponíveis da Sofia", () => {
  it("anuncia o chat indisponível e não apresenta alerta ou confiança fabricados", () => {
    render(<SofiaPage />);

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Sofia Chat indisponível neste ambiente");
    expect(status).toHaveTextContent(
      "Nenhuma conversa, mensagem, memória ou chamada de modelo foi iniciada.",
    );
    expect(status).not.toHaveTextContent(
      /0\.95|confidence_score|alerta processual|sugestão jurídica/i,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("anuncia a central indisponível sem métricas, fontes ou ações simuladas", () => {
    render(<SofiaEnterpriseCentral />);

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Sofia Enterprise indisponível neste ambiente");
    expect(status).toHaveTextContent(
      "Não há métricas, contexto, recomendações ou ações simuladas pela interface.",
    );
    expect(status).not.toHaveTextContent(
      /trust_score|confidence_score|245 mapeados|100%|TJRJ, STJ, STF/i,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
