import { describe, expect, it } from "vitest";
import { isLocalAuthenticatedE2E } from "@/lib/e2e-environment";

describe("ambiente de integração sintético", () => {
  const local = {
    DEV: true,
    VITE_E2E_AUTHENTICATED: "1",
    VITE_API_BASE_URL: "http://127.0.0.1:8010",
  };
  it("permite exercitar o contrato somente no servidor local de teste", () => {
    expect(isLocalAuthenticatedE2E(local)).toBe(true);
  });
  it("nega em produção, sem sinalizador ou com endereço externo", () => {
    expect(isLocalAuthenticatedE2E({ ...local, DEV: false })).toBe(false);
    expect(isLocalAuthenticatedE2E({ ...local, VITE_E2E_AUTHENTICATED: "0" })).toBe(false);
    expect(isLocalAuthenticatedE2E({ ...local, VITE_API_BASE_URL: "https://example.org" })).toBe(
      false,
    );
    expect(isLocalAuthenticatedE2E({ ...local, VITE_API_BASE_URL: undefined })).toBe(false);
  });
});
