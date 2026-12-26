import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/privacidade">{children}</a>,
}));
vi.mock("../src/components/public/PublicPageShell", () => ({
  PublicPageShell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { Route } from "../src/routes/piloto";

const Page = Route.options.component!;
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function fillValid() {
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Pessoa Sintética" } });
  fireEvent.change(screen.getByLabelText("Escritório"), { target: { value: "Escritório Teste" } });
  fireEvent.change(screen.getByLabelText("E-mail profissional"), {
    target: { value: "teste@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Área de atuação"), { target: { value: "Consumo" } });
  fireEvent.change(screen.getByLabelText("Tamanho do escritório"), {
    target: { value: "Individual" },
  });
}

it("associa erros aos campos e move o foco ao primeiro inválido", () => {
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Preparar mensagem" }));
  const nome = screen.getByLabelText("Nome");
  expect(nome.getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement).toBe(nome);
  expect(document.getElementById(nome.getAttribute("aria-describedby")!)).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Abrir WhatsApp/ })).toBeNull();
  expect(screen.getByRole("alert").textContent).toContain("Confira os campos");
});

it("rejeita e-mail inválido e ausência de consentimento", () => {
  render(<Page />);
  fillValid();
  fireEvent.change(screen.getByLabelText("E-mail profissional"), { target: { value: "invalido" } });
  fireEvent.click(screen.getByRole("button", { name: "Preparar mensagem" }));
  expect(screen.getByText("Informe um e-mail válido.")).toBeTruthy();
  expect(screen.getByText("Confirme o compartilhamento para continuar.")).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Abrir WhatsApp/ })).toBeNull();
});

it("prepara apenas um link explícito e o invalida após edição", () => {
  const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  render(<Page />);
  fillValid();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Preparar mensagem" }));
  expect(open).not.toHaveBeenCalled();
  const link = screen.getByRole("link", { name: /Abrir WhatsApp/ }) as HTMLAnchorElement;
  const url = new URL(link.href);
  expect(url.origin).toBe("https://wa.me");
  expect(url.searchParams.get("text")).toContain("Pessoa Sintética");
  expect(url.searchParams.get("text")).toContain("teste@example.com");
  expect(url.searchParams.get("text")).toContain("Consumo");
  expect(fetch).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Outra Pessoa" } });
  expect(screen.queryByRole("link", { name: /Abrir WhatsApp/ })).toBeNull();
});

it("REV-01 preserva os erros dos outros campos ao editar um campo", () => {
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Preparar mensagem" }));
  const email = screen.getByLabelText("E-mail profissional");
  const consent = screen.getByRole("checkbox");
  expect(email.getAttribute("aria-invalid")).toBe("true");
  fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Pessoa Teste" } });
  expect(screen.getByLabelText("Nome").getAttribute("aria-invalid")).toBe("false");
  expect(email.getAttribute("aria-invalid")).toBe("true");
  expect(consent.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(email.getAttribute("aria-describedby")!)).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain("Confira os campos");
});

it("REV-03 usa os valores atuais mesmo sem evento change e bloqueia valores inválidos", () => {
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  render(<Page />);
  fillValid();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Preparar mensagem" }));
  const nome = screen.getByLabelText("Nome") as HTMLInputElement;
  nome.value = "Nome Atual";
  const link = screen.getByRole("link", { name: /Abrir WhatsApp/ }) as HTMLAnchorElement;
  document.addEventListener("click", (event) => event.preventDefault(), { once: true });
  fireEvent.click(link);
  expect(new URL(link.href).searchParams.get("text")).toContain("Nome Atual");
  const consent = screen.getByRole("checkbox") as HTMLInputElement;
  consent.checked = false;
  expect(fireEvent.click(link)).toBe(false);
  expect(open).not.toHaveBeenCalled();
  expect(consent.getAttribute("aria-invalid")).toBe("true");
  expect(screen.queryByRole("link", { name: /Abrir WhatsApp/ })).toBeNull();
});
