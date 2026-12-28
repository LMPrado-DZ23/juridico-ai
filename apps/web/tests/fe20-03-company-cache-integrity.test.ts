import { describe, expect, it } from "vitest";
import { createQueryClient } from "../src/services/query-client";

describe("FE-20-03 — isolamento do cache na troca de empresa", () => {
  it("preserva a sessão e o perfil atual e invalida permissões e dados da empresa anterior", () => {
    const client = createQueryClient();
    client.setQueryData(["session"], { user: { id: "usuario" } });
    client.setQueryData(["profile", "usuario"], { company_id: "empresa-a" });
    client.setQueryData(["permissions", "papel"], ["ler"]);
    client.setQueryData(["feature-flags"], ["flag"]);
    client.setQueryData(["processes"], ["processo-a"]);
    client.setQueryData(["profile", "usuario"], { company_id: "empresa-b" });
    expect(client.getQueryData(["session"])).toEqual({ user: { id: "usuario" } });
    expect(client.getQueryData(["profile", "usuario"])).toEqual({ company_id: "empresa-b" });
    for (const key of [["permissions", "papel"], ["feature-flags"], ["processes"]])
      expect(client.getQueryData(key)).toBeUndefined();
    client.clear();
  });
});
