import { describe, expect, it, vi } from "vitest";
import { MutationObserver } from "@tanstack/react-query";
import { clearSensitiveQueries, createQueryClient } from "../src/services/query-client";

describe("Fatia W1 — fronteira de cache", () => {
  it("limpa dados sensíveis em success manual ao encerrar a sessão", () => {
    const client = createQueryClient();
    const manual: boolean[] = [];
    const unsubscribe = client.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && event.action.type === "success") {
        manual.push(event.action.manual === true);
      }
    });
    client.setQueryData(["session"], { user: { id: "a" } });
    client.setQueryData(["business"], "dado-a");
    client.setQueryData(["session"], null);
    expect(manual).toEqual([true, true, true]);
    expect(client.getQueryData(["business"])).toBeUndefined();
    unsubscribe();
    client.clear();
  });

  it.each([false, true])(
    "não executa mutationFn obsoleta (onMutate iniciado: %s)",
    async (started) => {
      const client = createQueryClient();
      client.setQueryData(["session"], { user: { id: "a" } });
      let release!: () => void;
      let entered!: () => void;
      const enteredPromise = new Promise<void>((resolve) => {
        entered = resolve;
      });
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      if (!started) client.getMutationCache().config.onMutate = () => gate;
      const onMutate = vi.fn(async () => {
        entered();
        await gate;
      });
      const mutationFn = vi.fn(async () => "resultado-a");
      const mutation = client.getMutationCache().build(client, { onMutate, mutationFn });
      const pending = mutation.execute(undefined).catch((error: unknown) => error);
      if (started) await enteredPromise;
      client.setQueryData(["session"], { user: { id: "b" } });
      release();
      await pending;
      expect(onMutate).toHaveBeenCalledTimes(started ? 1 : 0);
      expect(mutationFn).not.toHaveBeenCalled();
      client.clear();
    },
  );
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
