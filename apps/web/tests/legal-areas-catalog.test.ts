import { describe, expect, it } from "vitest";
import {
  getLegalArea,
  getLegalAreaStatusLabel,
  LEGAL_AREA_CATALOG,
  PILOT_LEGAL_AREA_ID,
} from "../src/modules/legal-areas/config/legal-areas";

describe("catálogo multiespecialidade", () => {
  it("mantém uma única área no piloto e lista as demais como planejadas", () => {
    const pilotAreas = LEGAL_AREA_CATALOG.filter((area) => area.status === "piloto");
    const plannedAreas = LEGAL_AREA_CATALOG.filter((area) => area.status === "planejada");

    expect(pilotAreas.map((area) => area.id)).toEqual([PILOT_LEGAL_AREA_ID]);
    expect(plannedAreas).toHaveLength(LEGAL_AREA_CATALOG.length - 1);
    expect(LEGAL_AREA_CATALOG.length).toBeGreaterThanOrEqual(10);
  });

  it("expõe status e identificação estáveis para a interface", () => {
    const pilot = getLegalArea(PILOT_LEGAL_AREA_ID);

    expect(pilot?.name).toBe("Cível, consumo e JEC");
    expect(getLegalAreaStatusLabel("piloto")).toBe("Área do piloto");
    expect(getLegalAreaStatusLabel("planejada")).toBe("Planejada");
    expect(pilot?.capabilities.length).toBeGreaterThan(0);
  });

  it("inclui a atuação criminalista no catálogo multiespecialidade", () => {
    const criminal = LEGAL_AREA_CATALOG.find((area) => area.id === "criminal");

    expect(criminal?.name).toBe("Criminal e atuação criminalista");
    expect(criminal?.status).toBe("planejada");
  });
});
