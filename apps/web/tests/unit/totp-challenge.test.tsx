// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ list: vi.fn(), verify: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { mfa: { listFactors: mocks.list } } },
}));
vi.mock("@/services/auth/passkeys", () => ({ verifyTotp: mocks.verify }));
import { TotpChallenge } from "@/components/auth/TotpChallenge";

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
it("permite selecionar um autenticador de reserva verificado", async () => {
  mocks.list.mockResolvedValue({
    data: {
      totp: [
        { id: "principal", status: "verified", friendly_name: "Principal" },
        { id: "reserva", status: "verified", friendly_name: "Reserva" },
        { id: "pendente", status: "unverified" },
      ],
    },
    error: null,
  });
  mocks.verify.mockResolvedValue(undefined);
  const onVerified = vi.fn();
  render(
    <TotpChallenge
      factorId="principal"
      allowFactorSelection
      onVerified={onVerified}
      onCancel={vi.fn()}
    />,
  );
  await screen.findByRole("option", { name: "Reserva" });
  fireEvent.change(screen.getByLabelText("Autenticador"), { target: { value: "reserva" } });
  fireEvent.change(screen.getByLabelText("Código de seis dígitos"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Verificar código" }));
  await waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
  expect(mocks.verify).toHaveBeenCalledWith("reserva", "123456");
  expect(screen.queryByRole("option", { name: "pendente" })).toBeNull();
});
it("mantém o desafio quando o provedor rejeita o código", async () => {
  mocks.verify.mockRejectedValue(new Error("detalhe interno"));
  const onVerified = vi.fn();
  render(<TotpChallenge factorId="principal" onVerified={onVerified} onCancel={vi.fn()} />);
  fireEvent.change(screen.getByLabelText("Código de seis dígitos"), {
    target: { value: "123456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Verificar código" }));
  await screen.findByRole("alert");
  expect(onVerified).not.toHaveBeenCalled();
});
