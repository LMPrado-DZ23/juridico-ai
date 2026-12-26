import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-27: remoção de serviços Supabase sem consumidores", () => {
  it("não mantém o contexto legado da Sofia nem o provisionamento administrativo órfão", () => {
    const files = ["modules/ai/services/sofia-context.ts", "services/admin-service.ts"];

    for (const file of files) expect(existsSync(resolve(root, file))).toBe(false);
  });
});
