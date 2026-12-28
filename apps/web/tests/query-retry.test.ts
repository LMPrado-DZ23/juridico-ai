import { describe, expect, it } from "vitest";
import { shouldRetryQuery } from "@/services/query-client";

describe("retentativas de consulta", () => {
  it("não repete falhas de acesso, validação ou cancelamento", () => {
    for (const kind of [
      "unauthorized",
      "forbidden",
      "not_found",
      "validation",
      "conflict",
      "aborted",
      "invalid_response",
      "timeout",
      "offline",
      "rate_limited",
    ]) {
      expect(shouldRetryQuery(0, { kind })).toBe(false);
    }
    expect(shouldRetryQuery(0, new Error("desconhecido"))).toBe(false);
  });

  it("limita retentativas de falha do servidor", () => {
    expect(shouldRetryQuery(0, { kind: "server" })).toBe(true);
    expect(shouldRetryQuery(1, { kind: "server" })).toBe(true);
    expect(shouldRetryQuery(2, { kind: "server" })).toBe(false);
  });
});
