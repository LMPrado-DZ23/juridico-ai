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

const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "showModal");
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "close");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  for (const [name, descriptor] of [
    ["showModal", originalShowModal],
    ["close", originalClose],
  ] as const) {
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, name, descriptor);
    else Reflect.deleteProperty(HTMLDialogElement.prototype, name);
  }
});

it("fecha o diálogo móvel e transfere o foco ao cruzar o breakpoint desktop", () => {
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
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
    },
  });
  render(
    <PublicPageShell>
      <main>Ajuda</main>
    </PublicPageShell>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
  const dialog = screen.getByRole("dialog", { name: "Menu do site" });
  const link = within(dialog).getByRole("link", { name: "Ajuda" });
  link.focus();
  expect(document.activeElement).toBe(link);
  expect(matchMedia).toHaveBeenCalledWith("(min-width: 80rem)");
  act(() => {
    media.matches = true;
    change();
  });
  expect((dialog as HTMLDialogElement).open).toBe(false);
  expect(document.activeElement).toBe(
    screen.getByRole("navigation", { name: "Navegação principal" }).querySelector("a"),
  );
});
