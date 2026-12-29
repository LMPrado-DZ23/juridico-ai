import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DraftWorkflowPreview } from "./DraftWorkflowPreview";

describe("DraftWorkflowPreview", () => {
    it("keeps the synthetic draft and approval boundary explicit", async () => {
        const user = userEvent.setup();
        render(<DraftWorkflowPreview />);

        expect(screen.getByText("Versão 01 · rascunho")).toBeInTheDocument();
        expect(screen.getByText("Nível oculto até a avaliação e liberação previstas em RQ-72b.")).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Aprovação" }));
        expect(screen.getByText("Aprovação indisponível nesta prévia")).toBeInTheDocument();
        expect(screen.getByText(/Exportação real e aprovação permanecem bloqueadas/)).toBeInTheDocument();
    });
});
