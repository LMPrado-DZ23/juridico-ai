import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectTabularReviewsLayout from "./layout";

describe("ProjectTabularReviewsLayout", () => {
    it("blocks both the project review list and detail route content", () => {
        render(
            <ProjectTabularReviewsLayout>
                <div>Conteúdo de revisão tabular</div>
            </ProjectTabularReviewsLayout>,
        );

        expect(
            screen.getByRole("heading", { name: "Em planejamento" }),
        ).toBeVisible();
        expect(screen.queryByText("Conteúdo de revisão tabular")).toBeNull();
    });
});
