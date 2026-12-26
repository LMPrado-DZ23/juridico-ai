import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PortalLoadingState } from "@/modules/crm/components/PortalLoadingState";

describe("carregamento acessível do Portal", () => {
  it("anuncia uma frase curta sem colocar os esqueletos na região viva", () => {
    render(
      <PortalLoadingState label="Carregando processos do Portal do cliente">
        <div data-testid="skeleton">Estrutura provisória</div>
      </PortalLoadingState>,
    );

    const region = screen.getByRole("region", {
      name: "Carregando processos do Portal do cliente",
    });
    const status = screen.getByRole("status");
    const skeleton = screen.getByTestId("skeleton");

    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toBe("Carregando processos do Portal do cliente");
    expect(status.contains(skeleton)).toBe(false);
  });
});
