import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(
    process.cwd(),
    "supabase/migrations/20261218220000_tenant_safe_legacy_portal_policies.sql",
  ),
  "utf8",
);

describe("F1-11 — fronteira RLS legada do Portal", () => {
  it("não mantém o ramo de papel que libera dados sem tenant", () => {
    expect(migration).not.toMatch(/role\s*<>\s*['"]CLIENTE_PORTAL['"]/i);
    expect(migration).toMatch(/company_id\s*=\s*public\.get_user_company_id\(\)/);
    expect(migration).toMatch(/public\.is_company_staff\(company_id\)/);
  });

  it("mantém o Portal legado staff-only enquanto os contratos FastAPI não existem", () => {
    expect(migration).toContain('"Legacy staff processes tenant isolation"');
    expect(migration).toContain('"Legacy staff documents tenant isolation"');
    expect(migration).toContain('"Legacy staff data rooms tenant isolation"');
    expect(migration).not.toMatch(/email\s*=\s*\(SELECT email/i);
  });
});
