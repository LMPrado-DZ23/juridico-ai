import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const apiRequestMock = vi.hoisted(() => vi.fn());
vi.mock("../src/services/api-client", () => ({
  apiRequest: apiRequestMock,
  ApiClientError: class ApiClientError extends Error {
    readonly name = "ApiClientError";
    constructor(
      readonly kind: string,
      message: string,
    ) {
      super(message);
    }
  },
}));

import { PortalProcessListSchema, PortalSummarySchema } from "../src/modules/crm/contracts/portal";
import { portalService } from "../src/modules/crm/services/portal-service";
import {
  PortalQueryError,
  PortalSessionState,
} from "../src/modules/crm/components/PortalContractState";
import { ApiClientError } from "../src/services/api-client";

const PROCESS_ID = "11111111-1111-4111-8111-111111111111";
const processItem = {
  id: PROCESS_ID,
  title: "Ação sintética",
  process_number: null,
  court: "Tribunal sintético",
  court_branch: null,
  status: "active",
  priority: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-02T00:00:00Z",
};

describe("F1-11 — contrato frontend do Portal", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("chama apenas os endpoints autenticados do contrato Portal", async () => {
    apiRequestMock.mockResolvedValueOnce({
      context: { display_name: "Cliente sintético" },
      counts: { processes: 1 },
    });
    apiRequestMock.mockResolvedValueOnce({ items: [processItem], total: 1 });

    await expect(portalService.getSummary()).resolves.toEqual({
      context: { display_name: "Cliente sintético" },
      counts: { processes: 1 },
    });
    await expect(portalService.getProcesses()).resolves.toEqual({
      items: [processItem],
      total: 1,
    });

    expect(apiRequestMock.mock.calls[0]?.[0]).toBe("/api/v1/portal/resumo");
    expect(apiRequestMock.mock.calls[1]?.[0]).toBe("/api/v1/portal/processos?limit=20&offset=0");
    expect(apiRequestMock.mock.calls[0]?.[1]).toMatchObject({ method: "GET" });
    expect(apiRequestMock.mock.calls[1]?.[1]).toMatchObject({ method: "GET" });
  });

  it("mantém o contrato fechado e rejeita autoridade de cliente no payload", () => {
    expect(
      PortalSummarySchema.safeParse({
        context: { display_name: "Cliente sintético" },
        counts: { processes: 0 },
        client_id: "cliente-forcado",
      }).success,
    ).toBe(false);
    expect(
      PortalProcessListSchema.safeParse({
        items: [{ ...processItem, client_id: "cliente-forcado" }],
        total: 1,
      }).success,
    ).toBe(false);
  });

  it("expõe loading e sessão ausente sem chamar a API", () => {
    const { rerender } = render(
      createElement(PortalSessionState, { loading: true, isAuthenticated: false }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Validando sua sessão");

    rerender(createElement(PortalSessionState, { loading: false, isAuthenticated: false }));
    expect(screen.getByRole("alert")).toHaveTextContent("Sessão necessária");
    expect(apiRequestMock).not.toHaveBeenCalled();
  });

  it("diferencia ausência de permissão e indisponibilidade offline", () => {
    render(
      createElement(PortalQueryError, {
        error: new ApiClientError("forbidden", "forbidden"),
        onRetry: vi.fn(),
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Portal sem permissão");

    cleanup();
    render(
      createElement(PortalQueryError, {
        error: new ApiClientError("offline", "offline"),
        onRetry: vi.fn(),
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Sem conexão");
  });

  it("não mantém client_id ou chamadas Supabase nas fontes do Portal", () => {
    const root = resolve(process.cwd(), "src");
    const files = [
      "modules/crm/hooks/use-portal.ts",
      "modules/crm/services/portal-service.ts",
      "modules/crm/contracts/portal.ts",
      "routes/portal-cliente/index.tsx",
      "routes/portal-cliente/processos.tsx",
    ];
    const source = files.map((file) => readFileSync(resolve(root, file), "utf8")).join("\n");
    expect(source).not.toMatch(/\bclient_id\s*:/);
    expect(source).not.toMatch(/supabase\s*\.from\s*\(/);
    expect(source).toContain("/api/v1/portal/resumo");
    expect(source).toContain("/api/v1/portal/processos");
  });
});
