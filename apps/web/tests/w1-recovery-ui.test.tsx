// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@/services/auth/password-recovery", () => ({
  beginPasswordRecovery: async () => true,
  discardPasswordRecovery: vi.fn(),
  updateRecoveredPassword: vi.fn(),
}));
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";

it("foca a confirmação e anuncia a divergência", async () => {
  render(<ResetPasswordPage />);
  const password = await screen.findByLabelText("Nova senha");
  const confirmation = screen.getByLabelText("Confirmar nova senha");
  fireEvent.change(password, { target: { value: "synthetic-one" } });
  fireEvent.change(confirmation, { target: { value: "synthetic-two" } });
  fireEvent.click(screen.getByRole("button", { name: "Atualizar senha" }));
  await waitFor(() => expect(document.activeElement).toBe(confirmation));
  expect(screen.getByRole("alert").textContent).toContain("As senhas não coincidem");
  expect(confirmation.getAttribute("aria-invalid")).toBe("true");
  fireEvent.change(confirmation, { target: { value: "synthetic-one" } });
  expect(screen.queryByRole("alert")).toBeNull();
});
