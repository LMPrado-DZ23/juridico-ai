import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const route = readFileSync(resolve(process.cwd(), "src/routes/ia/index.tsx"), "utf8");

describe("FE-20-12 — fronteira fail-closed da Central de Comunicação", () => {
  it("não monta chat legado nem deriva tenant no cliente", () => {
    expect(route).toContain("Serviço indisponível neste ambiente");
    expect(route).toContain("contrato FastAPI tenant-scoped");
    expect(route).toContain("Nenhuma conversa, mensagem, custo, memória");
    expect(route).not.toContain("useChatRooms");
    expect(route).not.toContain("ChatWindow");
    expect(route).not.toContain("supabase");
    expect(route).not.toContain("company_id");
  });
});
