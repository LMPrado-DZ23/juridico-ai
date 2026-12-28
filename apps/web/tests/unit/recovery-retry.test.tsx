// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ session: vi.fn(), get: vi.fn(), post: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: mocks.session } },
}));
vi.mock("@/services/auth/recovery-support", () => ({
  getRecoveryRequest: mocks.get,
  requestRecovery: mocks.post,
}));
import { RecoverySupportRequest } from "@/components/auth/RecoverySupportRequest";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ data: { session: { user: { id: "usuario" } } }, error: null });
  mocks.get.mockResolvedValue(null);
});
afterEach(cleanup);
it("permite consultar novamente após falha transitória da sessão", async () => {
  mocks.session.mockRejectedValueOnce(new Error("temporária"));
  render(<RecoverySupportRequest onBack={vi.fn()} />);
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: "Consultar novamente" }));
  expect(await screen.findByLabelText("Código de suporte (32 caracteres)")).toBeTruthy();
});
it("reconcilia um envio incerto sem repetir o POST", async () => {
  mocks.get
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ id: "solicitacao", status: "pendente" });
  mocks.post.mockRejectedValueOnce(new Error("timeout"));
  render(<RecoverySupportRequest onBack={vi.fn()} />);
  fireEvent.change(await screen.findByLabelText("Código de suporte (32 caracteres)"), {
    target: { value: "a".repeat(32) },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar solicitação" }));
  await screen.findByText(/Solicitação solicitacao/);
  await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(2));
  expect(mocks.post).toHaveBeenCalledTimes(1);
});
it("não repete automaticamente quando a reconciliação falha", async () => {
  mocks.get
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(null);
  mocks.post.mockRejectedValueOnce(new Error("timeout"));
  render(<RecoverySupportRequest onBack={vi.fn()} />);
  fireEvent.change(await screen.findByLabelText("Código de suporte (32 caracteres)"), {
    target: { value: "a".repeat(32) },
  });
  fireEvent.click(screen.getByRole("button", { name: "Enviar solicitação" }));
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: "Consultar novamente" }));
  await screen.findByLabelText("Código de suporte (32 caracteres)");
  expect(mocks.post).toHaveBeenCalledTimes(1);
});
