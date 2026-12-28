import { describe, expect, it } from "vitest";
import {
  permissionsFromScopes,
  SessionContextSchema,
  verifySessionSubject,
} from "@/services/auth-context";

describe("contexto autorizado da sessão", () => {
  const context = {
    subject: "user-a",
    tenant_id: "00000000-0000-0000-0000-000000000001",
    role: "advogado",
    scopes: ["casos:read"],
  };
  it("rejeita sujeito divergente e empresa inválida", () => {
    expect(() => verifySessionSubject(context, "user-b")).toThrow("IDENTITY_MISMATCH");
    expect(SessionContextSchema.safeParse({ ...context, tenant_id: "invalid" }).success).toBe(
      false,
    );
    expect(verifySessionSubject(context, "user-a")).toEqual(context);
  });
  it("não concede escrita ou administração a partir de leitura", () => {
    expect(permissionsFromScopes(context.scopes)).toContain("process.view");
    expect(permissionsFromScopes(context.scopes)).not.toContain("process.edit");
    expect(permissionsFromScopes([])).toEqual([]);
    expect(permissionsFromScopes(["casos:write"])).toContain("process.edit");
  });
});
