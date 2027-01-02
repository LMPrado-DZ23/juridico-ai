import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MissionRouteGate } from "./MissionRouteGate";

describe("MissionRouteGate", () => {
    it("renders the planning boundary instead of the unfinished route", () => {
        render(
            <MissionRouteGate>
                <div>Conteúdo fora da missão</div>
            </MissionRouteGate>,
        );

        expect(
            screen.getByRole("heading", { name: "Em planejamento" }),
        ).toBeVisible();
        expect(screen.queryByText("Conteúdo fora da missão")).toBeNull();
    });
});
