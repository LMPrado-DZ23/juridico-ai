import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OfflineBanner } from "../src/components/feedback/OfflineBanner";

describe("OfflineBanner", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("lê o estado offline após a hidratação sem alterar a primeira árvore", async () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);

    render(<OfflineBanner />);

    await waitFor(() => expect(screen.getByRole("status")).toBeVisible());
  });

  it("reage às transições online/offline do navegador", async () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(true);

    render(<OfflineBanner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    fireEvent(window, new Event("offline"));
    await waitFor(() => expect(screen.getByRole("status")).toBeVisible());

    fireEvent(window, new Event("online"));
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  });
});
