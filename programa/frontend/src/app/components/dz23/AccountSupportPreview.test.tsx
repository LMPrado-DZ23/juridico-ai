import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AccountSupportPreview } from "./AccountSupportPreview";

describe("AccountSupportPreview", () => {
    it("covers the first-use areas and marks unavailable notices as planning", () => {
        render(<AccountSupportPreview />);
        expect(screen.getByRole("heading", { name: "Conta, acesso e ajuda" })).toBeInTheDocument();
        expect(screen.getByText("Pessoas e acesso")).toBeInTheDocument();
        expect(screen.getByText("IA da pessoa")).toBeInTheDocument();
        expect(screen.getByText("Em planejamento")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Ajuda/ })).toHaveAttribute("href", "/support");
    });
});
