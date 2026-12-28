import { describe, expect, it } from "vitest";
import {
  PILOT_FLAGS_PATH,
  PILOT_PROFILE_PATH,
  PilotFlagsSchema,
  PilotProfileSchema,
} from "@dz23/contracts";

const profile = {
  id: "usuario-teste",
  company_id: "empresa-teste",
  role_id: "papel-teste",
  role: { name: "Advogado" },
  permissions: ["casos:ler"],
};

describe("contrato de acesso do piloto", () => {
  it("exige empresa, papel e permissões explícitos", () => {
    expect(PilotProfileSchema.safeParse(profile).success).toBe(true);
    for (const field of ["id", "company_id", "role_id", "role", "permissions"]) {
      const incomplete = { ...profile } as Record<string, unknown>;
      delete incomplete[field];
      expect(PilotProfileSchema.safeParse(incomplete).success).toBe(false);
    }
  });

  it.each(["id", "company_id", "role_id"])("recusa identificador vazio em %s", (field) => {
    for (const value of ["", "  ", null, 42]) {
      expect(PilotProfileSchema.safeParse({ ...profile, [field]: value }).success).toBe(false);
    }
  });

  it("exige papel utilizável e permissões textuais válidas", () => {
    for (const role of [null, {}, { name: "" }, { name: "  " }, "Advogado"]) {
      expect(PilotProfileSchema.safeParse({ ...profile, role }).success).toBe(false);
    }
    for (const permissions of [null, "casos:ler", [""], ["  "], [42]]) {
      expect(PilotProfileSchema.safeParse({ ...profile, permissions }).success).toBe(false);
    }
    expect(PilotProfileSchema.safeParse({ ...profile, permissions: [] }).success).toBe(true);
  });

  it("valida campos opcionais e descarta propriedades desconhecidas", () => {
    const parsed = PilotProfileSchema.parse({ ...profile, avatar_url: null, extra: true });
    expect(parsed).toEqual({ ...profile, avatar_url: null });
    for (const field of ["full_name", "email", "avatar_url"]) {
      expect(PilotProfileSchema.safeParse({ ...profile, [field]: 42 }).success).toBe(false);
    }
  });

  it("mantém os caminhos compartilhados dos contratos", () => {
    expect(PILOT_PROFILE_PATH).toBe("/api/v1/usuarios/me");
    expect(PILOT_FLAGS_PATH).toBe("/api/v1/feature-flags");
  });

  it("rejeita flags com valores não booleanos", () => {
    expect(PilotFlagsSchema.safeParse({ piloto: false }).success).toBe(true);
    expect(PilotFlagsSchema.safeParse({ piloto: "true" }).success).toBe(false);
    expect(PilotFlagsSchema.safeParse({ piloto: 1 }).success).toBe(false);
    expect(PilotFlagsSchema.safeParse({ "": true }).success).toBe(false);
    expect(PilotFlagsSchema.safeParse({ "  ": true }).success).toBe(false);
    expect(PilotFlagsSchema.safeParse([]).success).toBe(false);
    expect(PilotFlagsSchema.safeParse(null).success).toBe(false);
    expect(PilotFlagsSchema.parse({})).toEqual({});
  });
});
