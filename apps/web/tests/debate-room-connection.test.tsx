import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DebateWorkspaceConnection } from "@/modules/legal-process/contracts/debate-workspace";

const online = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-online-status", () => ({ useOnlineStatus: online }));
vi.mock("../src/modules/legal-process/components/DebateWorkspace", () => ({
  DebateWorkspace: () => <p>Espaço conectado</p>,
}));

import { DebateRoomTab } from "../src/modules/legal-process/components/DebateRoomTab";

const connection: DebateWorkspaceConnection = {
  snapshot: {
    processId: "caso-a",
    revision: "v1",
    acknowledgedOperationKeys: [],
    inventoryComplete: true,
    canStart: true,
    canIntervene: false,
    maxRounds: 3,
    maxTokens: 1000,
    maxCentavos: 2500,
    providers: [],
    session: null,
  },
  execute: vi.fn(),
};

describe("conexão da sala ao processo", () => {
  it("exibe o espaço somente para o processo correspondente e online", () => {
    online.mockReturnValue(true);
    const view = render(<DebateRoomTab processId="caso-a" connection={connection} />);
    expect(screen.getByText("Espaço conectado")).toBeVisible();
    view.rerender(<DebateRoomTab processId="caso-b" connection={connection} />);
    expect(screen.queryByText("Espaço conectado")).not.toBeInTheDocument();
    online.mockReturnValue(false);
    view.rerender(<DebateRoomTab processId="caso-a" connection={connection} />);
    expect(screen.getByText("Debate indisponível sem conexão")).toBeVisible();
    expect(screen.queryByText("Espaço conectado")).not.toBeInTheDocument();
    expect(connection.execute).not.toHaveBeenCalled();
  });
});
