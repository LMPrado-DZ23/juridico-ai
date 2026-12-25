import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd(), "src");

describe("FE-20-28: remoção de repositório Supabase sem consumidores", () => {
  it("não mantém a abstração de repositório sem implementações", () => {
    expect(existsSync(resolve(root, "repositories/supabase-repository.ts"))).toBe(false);
  });
});
