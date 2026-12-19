import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PortalProcessPagination } from "../src/routes/portal-cliente/processos";
import {
  PORTAL_PROCESS_PAGE_SIZE,
  PortalProcessPageSchema,
} from "../src/modules/crm/contracts/portal";
import { portalService } from "../src/modules/crm/services/portal-service";

const apiRequestMock = vi.hoisted(() => vi.fn());
vi.mock("../src/services/api-client", () => ({
  apiRequest: apiRequestMock,
  ApiClientError: class ApiClientError extends Error {},
}));

describe("F1-12 — paginação operacional do Portal", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("usa limit/offset do contrato real e não envia autoridade de cliente", async () => {
    apiRequestMock.mockResolvedValueOnce({ items: [], total: 41 });

    await expect(portalService.getProcesses({ limit: 20, offset: 40 })).resolves.toEqual({
      items: [],
      total: 41,
    });

    expect(apiRequestMock).toHaveBeenCalledWith(
      "/api/v1/portal/processos?limit=20&offset=40",
      expect.objectContaining({ method: "GET", schema: PortalProcessPageSchema }),
    );
    expect(apiRequestMock.mock.calls[0]?.[0]).not.toContain("client_id");
  });

  it("deriva somente o número de páginas a partir do total recebido", () => {
    expect(PORTAL_PROCESS_PAGE_SIZE).toBe(20);
    expect(PortalProcessPageSchema.safeParse({ items: [], total: 41 }).success).toBe(true);
    expect(
      PortalProcessPageSchema.safeParse({
        items: [
          {
            id: "11111111-1111-4111-8111-111111111111",
            title: "Caso sintético",
            process_number: null,
            court: null,
            court_branch: null,
            status: "active",
            priority: null,
            created_at: "2026-01-01T00:00:00Z",
            updated_at: "2026-01-01T00:00:00Z",
          },
        ],
        total: 0,
      }).success,
    ).toBe(false);
  });

  it("oferece navegação por teclado com nomes acessíveis", () => {
    const onPageChange = vi.fn();
    render(<PortalProcessPagination page={2} totalPages={3} onPageChange={onPageChange} />);

    expect(screen.getByRole("navigation", { name: "Paginação dos processos" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ir para a página anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Ir para a próxima página" }));
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });

  it("desabilita os controles enquanto a página está sendo atualizada", () => {
    render(<PortalProcessPagination page={2} totalPages={3} disabled onPageChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Ir para a página anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ir para a próxima página" })).toBeDisabled();
  });
});
