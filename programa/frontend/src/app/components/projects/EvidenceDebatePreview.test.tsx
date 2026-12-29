import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EvidenceDebatePreview } from "./EvidenceDebatePreview";

describe("EvidenceDebatePreview", () => {
    it("identifies the synthetic evidence view and switches to the synthetic debate", async () => {
        const user = userEvent.setup();
        render(<EvidenceDebatePreview />);

        expect(screen.getByText("Demonstração simulada")).toBeInTheDocument();
        expect(screen.getByRole("tabpanel", { name: "Provas simuladas" })).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: /Debate/ }));
        expect(screen.getByRole("tabpanel", { name: "Debate simulado" })).toBeInTheDocument();
        expect(screen.getByText("Registra divergência; não emite decisão.")).toBeInTheDocument();
    });
});
