import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OfflineBanner } from "../src/components/feedback/OfflineBanner";
import { origemDoServico, usaInternet } from "../src/components/feedback/online-feature-path";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("PC-12 origem da conexão", () => {
  it.each([
    ["http://localhost:8000", "loopback"],
    ["http://127.0.0.1:8000", "loopback"],
    ["http://127.0.0.2:8000", "indeterminada"],
    ["http://[::1]:8000", "indeterminada"],
    ["https://api.exemplo.test", "remota"],
    ["https://servico.exemplo.test", "remota"],
    ["http://localhost.exemplo.test", "indeterminada"],
    ["http://0.0.0.0:8000", "indeterminada"],
    ["https://usuario:senha@api.exemplo.test", "indeterminada"],
    ["endereço inválido", "indeterminada"],
  ] as const)("classifica %s", (base, origem) => {
    expect(origemDoServico(base, "https://app.exemplo.test")).toBe(origem);
  });

  it("considera a origem da página quando a base não foi configurada", () => {
    expect(origemDoServico("", "http://localhost:5173")).toBe("loopback");
    expect(origemDoServico(undefined, "https://app.exemplo.test")).toBe("remota");
    expect(origemDoServico(undefined, undefined)).toBe("indeterminada");
  });

  it.each([
    ["/api", "http://localhost:5173", "indeterminada"],
    ["/api", "https://app.exemplo.test", "indeterminada"],
    ["/api", undefined, "indeterminada"],
    ["/api", "origem inválida", "indeterminada"],
    ["/api", "https://usuario:senha@app.exemplo.test", "indeterminada"],
    ["//api.exemplo.test", "https://app.exemplo.test", "indeterminada"],
    ["https://api.exemplo.test", "origem inválida", "remota"],
    ["http://0.0.0.0:8000/api", "http://localhost:5173", "indeterminada"],
  ] as const)("resolve %s com origem %s", (base, pagina, esperado) => {
    expect(origemDoServico(base, pagina)).toBe(esperado);
  });

  it("só aceita HTTP local na configuração em desenvolvimento", () => {
    vi.stubEnv("DEV", true);
    expect(origemDoServico("http://localhost:8000", undefined)).toBe("loopback");
    expect(origemDoServico("http://127.0.0.1:8000", undefined)).toBe("loopback");
    vi.stubEnv("DEV", false);
    expect(origemDoServico("http://localhost:8000", undefined)).toBe("indeterminada");
    expect(origemDoServico("https://localhost:8000", undefined)).toBe("loopback");
    expect(origemDoServico(undefined, "http://localhost:5173")).toBe("loopback");
  });

  it("inclui casos e peças quando a API é remota", () => {
    for (const caminho of [
      "/processos",
      "/processos/caso-sintetico",
      "/pecas-juridicas",
      "/aprovacoes",
    ]) {
      expect(usaInternet(caminho, "https://api.exemplo.test")).toBe(true);
      expect(usaInternet(caminho, "http://127.0.0.1:8000")).toBe(false);
      expect(usaInternet(caminho, undefined, undefined)).toBe(true);
    }
    expect(usaInternet("/jurisprudencia", "http://localhost:8000")).toBe(true);
  });

  it("atualiza o aviso ao navegar e ao reconectar, sem bloquear a página", async () => {
    const rede = vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    function Pagina({ caminho, base }: { caminho: string; base: string }) {
      return (
        <>
          {usaInternet(caminho, base) && <OfflineBanner />}
          <main>{caminho}</main>
        </>
      );
    }
    const { rerender } = render(<Pagina caminho="/processos" base="https://api.exemplo.test" />);
    await screen.findByRole("status");
    expect(screen.getByRole("main")).toHaveTextContent("/processos");
    rerender(<Pagina caminho="/pecas-juridicas" base="http://localhost:8000" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("/pecas-juridicas");
    rerender(<Pagina caminho="/jurisprudencia" base="http://localhost:8000" />);
    await screen.findByRole("status");
    rede.mockReturnValue(true);
    fireEvent(window, new Event("online"));
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  });
});
