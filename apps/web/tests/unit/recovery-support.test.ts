import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/services/api-client", () => ({ apiRequest: mocks.request }));
import {
  generateSupportCodes,
  getRecoveryRequest,
  requestRecovery,
} from "@/services/auth/recovery-support";
beforeEach(() => vi.resetAllMocks());
it("vincula operações sensíveis à identidade esperada", async () => {
  mocks.request.mockResolvedValue({});
  await generateSupportCodes("usuario");
  await getRecoveryRequest("usuario");
  await requestRecovery("usuario", "a".repeat(32));
  for (const [, options] of mocks.request.mock.calls) {
    expect(options).toMatchObject({ sensitive: true, expectedUserId: "usuario" });
  }
  expect(mocks.request.mock.calls[2]?.[1]?.body).toEqual({ codigo: "a".repeat(32) });
});
it("rejeita resposta de solicitação que tente representar autenticação", async () => {
  mocks.request.mockResolvedValue({});
  await requestRecovery("usuario", "a".repeat(32));
  const options = mocks.request.mock.calls[0]?.[1];
  expect(
    options.schema.safeParse({
      id: "00000000-0000-4000-8000-000000000001",
      status: "aal2",
    }).success,
  ).toBe(false);
});
