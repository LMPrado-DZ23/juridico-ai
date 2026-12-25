import { describe, expect, it } from "vitest";
import { createQueryClient } from "../src/services/query-client";

describe("Fatia W1 — fronteira de cache", () => {
  it("descarta dados de negócio ao trocar empresa, usuário e sessão", async () => {
    const client = createQueryClient();
    client.setQueryData(["session"], { user: { id: "usuario-a" } });
    client.setQueryData(["profile", "usuario-a"], { company_id: "empresa-a" });
    client.setQueryData(["permissions", "papel"], ["ler"]);
    client.setQueryData(["feature-flags"], ["habilitada"]);
    client.setQueryData(["processes"], ["dado-a"]);
    let finish!: (value: string[]) => void;
    const pending = client
      .fetchQuery({
        queryKey: ["pendente"],
        queryFn: () =>
          new Promise<string[]>((resolve) => {
            finish = resolve;
          }),
      })
      .catch(() => undefined);
    client.setQueryData(["profile", "usuario-a"], { company_id: "empresa-b" });
    expect(client.getQueryData(["processes"])).toBeUndefined();
    expect(client.getQueryData(["permissions", "papel"])).toBeUndefined();
    expect(client.getQueryData(["feature-flags"])).toBeUndefined();
    finish(["dado-atrasado"]);
    await pending;
    expect(client.getQueryData(["pendente"])).toBeUndefined();
    client.setQueryData(["processes"], ["dado-b"]);
    client.setQueryData(["session"], { user: { id: "usuario-b" } });
    expect(client.getQueryData(["processes"])).toBeUndefined();
    expect(client.getQueryData(["permissions", "papel"])).toBeUndefined();
    client.setQueryData(["profile", "usuario-b"], { company_id: "empresa-b" });
    client.setQueryData(["processes"], ["dado-outro-usuario"]);
    client.setQueryData(["session"], null);
    expect(client.getQueryData(["processes"])).toBeUndefined();
    client.clear();
  });

  it("preserva o cache quando a identidade permanece e separa empresas com a mesma chave", () => {
    const client = createQueryClient();
    client.setQueryData(["session"], { user: { id: "u" } });
    client.setQueryData(["profile", "u"], { company_id: "a" });
    client.setQueryData(["dados"], ["a"]);
    const firstHash = client.getQueryCache().find({ queryKey: ["dados"] })?.queryHash;
    client.setQueryData(["session"], { user: { id: "u" } });
    expect(client.getQueryData(["dados"])).toEqual(["a"]);
    client.setQueryData(["profile", "u"], { company_id: "b" });
    client.setQueryData(["dados"], ["b"]);
    const secondHash = client.getQueryCache().find({ queryKey: ["dados"] })?.queryHash;
    expect(secondHash).toBe(firstHash);
    expect(client.getQueryData(["dados"])).toEqual(["b"]);
    client.clear();
  });
});
