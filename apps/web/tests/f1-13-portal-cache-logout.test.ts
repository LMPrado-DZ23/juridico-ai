import { describe, expect, it } from "vitest";
import { createQueryClient } from "../src/services/query-client";

describe("F1-13 — cache sensível do Portal no logout", () => {
  it("descarta resumo e processos ao encerrar a sessão", () => {
    const client = createQueryClient();
    client.setQueryData(["session"], { user: { id: "usuario" } });
    client.setQueryData(["profile", "usuario"], { company_id: "empresa" });
    client.setQueryData(["portal-summary"], { total: 1 });
    client.setQueryData(["portal-processes"], ["processo-sintetico"]);
    client.setQueryData(["session"], null);
    expect(client.getQueryData(["portal-summary"])).toBeUndefined();
    expect(client.getQueryData(["portal-processes"])).toBeUndefined();
    client.clear();
  });
});
