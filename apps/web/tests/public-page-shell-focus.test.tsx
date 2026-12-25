// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, act, within } from "@testing-library/react";
import { PublicPageShell } from "../src/components/public/PublicPageShell";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: React.ComponentProps<"a"> & { to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("../src/components/public/PublicFooter", () => ({ PublicFooter: () => null }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("fecha o menu e transfere o foco à navegação desktop ao cruzar md", () => {
  let change = () => {};
  const media = {
    matches: false,
    addEventListener: (_: string, callback: () => void) => {
      change = callback;
    },
    removeEventListener: vi.fn(),
  };
  const matchMedia = vi.fn(() => media);
  vi.stubGlobal("matchMedia", matchMedia);
  render(
    <PublicPageShell>
      <main>Ajuda</main>
    </PublicPageShell>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Menu" }));
  const link = within(
    screen.getByRole("navigation", { name: "Navegação pública móvel" }),
  ).getByRole("link", { name: "Ajuda" });
  link.focus();
  expect(document.activeElement).toBe(link);
  expect(matchMedia).toHaveBeenCalledWith("(min-width: 768px)");
  act(() => {
    media.matches = true;
    change();
  });
  expect(screen.getByRole("button", { name: "Menu" }).getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(
    screen.getByRole("navigation", { name: "Navegação pública" }).querySelector("a"),
  );
});
