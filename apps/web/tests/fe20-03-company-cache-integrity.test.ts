import { describe, expect, it } from "vitest";
import { createQueryClient } from "../src/services/query-client";

describe("FE-20-03 - isolamento do cache na troca de empresa", () => {
  it("preserva identidade e descarta dados de negocio na troca de empresa", async () => {
    const client = createQueryClient();
    try {
      client.setQueryData(["session"], { user: { id: "usuario" } });
      client.setQueryData(["profile", "usuario"], { company_id: "empresa-a" });
      client.setQueryData(["permissions"], ["ler-a"]);
      client.setQueryData(["feature-flags"], ["a"]);
      client.setQueryData(["inventario", "processo"], ["a"]);
      let finish!: (value: string) => void;
      const pending = client
        .fetchQuery({
          queryKey: ["matriz-provas", "processo"],
          queryFn: () =>
            new Promise<string>((resolve) => {
              finish = resolve;
            }),
        })
        .catch(() => undefined);
      client.setQueryData(["profile", "usuario"], { company_id: "empresa-b" });
      expect(client.getQueryData(["session"])).toEqual({ user: { id: "usuario" } });
      expect(client.getQueryData(["profile", "usuario"])).toEqual({ company_id: "empresa-b" });
      for (const key of [["permissions"], ["feature-flags"], ["inventario", "processo"]])
        expect(client.getQueryData(key)).toBeUndefined();
      finish("resposta antiga");
      await pending;
      expect(client.getQueryData(["matriz-provas", "processo"])).toBeUndefined();
    } finally {
      client.clear();
    }
  });
});
