import { describe, expect, it } from "vitest";
import { MutationObserver } from "@tanstack/react-query";
import { clearSensitiveQueries, createQueryClient } from "../src/services/query-client";

describe("Fatia W1 — fronteira de cache", () => {
  it.each(["success", "error"] as const)(
    "ignora callbacks tardios de %s após troca de sessão",
    async (outcome) => {
      const client = createQueryClient();
      client.setQueryData(["session"], { user: { id: "a" } });
      client.setQueryData(["profile", "a"], { company_id: "a" });
      let finish!: (value: string) => void;
      let fail!: (error: Error) => void;
      const deferred = new Promise<string>((resolve, reject) => {
        finish = resolve;
        fail = reject;
      });
      const write = () => client.setQueryData(["business"], "dado-a");
      const observer = new MutationObserver(client, {
        mutationFn: () => deferred,
        onSuccess: write,
        onError: write,
        onSettled: write,
      });
      const unsubscribe = observer.subscribe(() => {});
      const pending = observer
        .mutate(undefined, {
          onSuccess: write,
          onError: write,
          onSettled: write,
        })
        .catch(() => undefined);
      await Promise.resolve();
      client.setQueryData(["session"], { user: { id: "b" } });
      client.setQueryData(["profile", "b"], { company_id: "b" });
      client.setQueryData(["business"], "dado-b");
      if (outcome === "success") finish("dado-a");
      else fail(new Error("falha sintética"));
      await pending;
      expect(client.getQueryData(["business"])).toBe("dado-b");
      unsubscribe();
      client.clear();
    },
  );

  it("descarta efeitos no cliente anterior mesmo após limpar e reutilizar a identidade", async () => {
    const previous = createQueryClient();
    const active = createQueryClient();
    let finish!: (value: string) => void;
    const deferred = new Promise<string>((resolve) => {
      finish = resolve;
    });
    const mutation = previous.getMutationCache().build(previous, {
      mutationFn: () => deferred,
      onSuccess: (value) => previous.setQueryData(["business"], value),
    });
    const pending = mutation.execute(undefined);
    await Promise.resolve();
    clearSensitiveQueries(previous);
    active.setQueryData(["business"], "atual");
    finish("antigo");
    await pending;
    expect(previous.getQueryData(["business"])).toBeUndefined();
    expect(active.getQueryData(["business"])).toBe("atual");
    previous.clear();
    active.clear();
  });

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
