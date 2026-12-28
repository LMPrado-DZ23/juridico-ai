import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PwaUpdateNotice } from "@/components/pwa/PwaUpdateNotice";

function setup(waiting = false) {
  const installing = Object.assign(new EventTarget(), { state: "installing" });
  const registration = Object.assign(new EventTarget(), {
    waiting: waiting ? ({} as object | null) : null,
    installing,
    update: vi.fn().mockResolvedValue(undefined),
  });
  const workers = Object.assign(new EventTarget(), {
    controller: {} as object | null,
    getRegistration: vi.fn().mockResolvedValue(registration),
  });
  const network = { serviceWorker: workers, onLine: true };
  vi.stubGlobal("navigator", network);
  return { installing, registration, workers, network };
}
async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("aviso de atualização PWA", () => {
  it("compartilha a consulta pendente entre montagem e foco", async () => {
    const s = setup();
    let reject!: (error: Error) => void;
    s.workers.getRegistration.mockReturnValueOnce(
      new Promise((_, fail) => {
        reject = fail;
      }),
    );
    render(<PwaUpdateNotice />);
    act(() => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(s.workers.getRegistration).toHaveBeenCalledTimes(1);
    await act(async () => {
      reject(new Error("registro"));
    });
    const retry = screen.getByRole("button", { name: "Tentar verificar novamente" });
    await act(async () => {
      fireEvent.click(retry);
    });
    expect(s.workers.getRegistration).toHaveBeenCalledTimes(2);
    expect(s.registration.update).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("associa o registro da nova geração após troca de controlador", async () => {
    const s = setup();
    let resolve!: (value: typeof s.registration) => void;
    s.workers.getRegistration.mockReturnValueOnce(
      new Promise((done) => {
        resolve = done;
      }),
    );
    render(<PwaUpdateNotice />);
    await act(async () => {
      s.workers.dispatchEvent(new Event("controllerchange"));
    });
    expect(s.workers.getRegistration).toHaveBeenCalledTimes(2);
    await act(async () => {
      resolve(s.registration);
    });
    act(() => {
      s.registration.waiting = {};
      s.registration.dispatchEvent(new Event("updatefound"));
    });
    expect(screen.getByText(/Uma atualização está disponível/)).toBeTruthy();
  });

  it("limpa a falha de registro recuperado mesmo sem controlador", async () => {
    const s = setup();
    s.workers.controller = null;
    s.workers.getRegistration.mockRejectedValueOnce(new Error("registro"));
    render(<PwaUpdateNotice />);
    await flush();
    const retry = screen.getByRole("button", { name: "Tentar verificar novamente" });
    await act(async () => {
      fireEvent.click(retry);
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(s.registration.update).not.toHaveBeenCalled();
  });

  it("ignora rejeição de registro anterior à troca de controlador", async () => {
    const s = setup();
    let reject!: (error: Error) => void;
    s.workers.getRegistration.mockReturnValueOnce(
      new Promise((_, fail) => {
        reject = fail;
      }),
    );
    render(<PwaUpdateNotice />);
    act(() => {
      s.workers.dispatchEvent(new Event("controllerchange"));
    });
    await act(async () => {
      reject(new Error("registro antigo"));
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("desabilita a tentativa offline e volta a verificar ao reconectar", async () => {
    const s = setup();
    s.registration.update.mockRejectedValueOnce(new Error("rede"));
    render(<PwaUpdateNotice />);
    await flush();
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    s.network.onLine = false;
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByText(/Sem conexão/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar verificar novamente" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    const updatesBeforeClick = s.registration.update.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /Tentar verificar/ }));
    expect(s.registration.update).toHaveBeenCalledTimes(updatesBeforeClick);
    s.network.onLine = true;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    const retry = screen.getByRole("button", { name: "Tentar verificar novamente" });
    expect(retry).toBeEnabled();
    await act(async () => {
      fireEvent.click(retry);
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(s.registration.update).toHaveBeenCalledTimes(2);
  });

  it("devolve o foco anterior ao dispensar o aviso pelo usuário", async () => {
    setup(true);
    render(
      <>
        <button>Conteúdo anterior</button>
        <PwaUpdateNotice />
      </>,
    );
    await flush();
    const previous = screen.getByRole("button", { name: "Conteúdo anterior" });
    const dismiss = screen.getByRole("button", { name: "Avisar depois" });
    act(() => {
      previous.focus();
      dismiss.focus();
    });
    fireEvent.click(dismiss);
    expect(previous).toHaveFocus();
  });

  it("avisa para um novo worker após dispensa sem reabrir o mesmo aviso no foco", async () => {
    const s = setup(true);
    render(<PwaUpdateNotice />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "Avisar depois" }));
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(screen.queryByRole("status")).toBeNull();
    act(() => {
      s.registration.waiting = {};
      s.registration.dispatchEvent(new Event("updatefound"));
    });
    expect(screen.getByText(/Salve suas edições no servidor/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Avisar depois" }));
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("avisa sem recarregar e limpa ao trocar o controlador", async () => {
    const s = setup(true);
    render(<PwaUpdateNotice />);
    await flush();
    expect(screen.getByText(/Salve suas edições no servidor/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Avisar depois" }));
    expect(screen.queryByRole("status")).toBeNull();
    act(() => {
      s.workers.dispatchEvent(new Event("controllerchange"));
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(s.registration.update).not.toHaveBeenCalled();
  });
  it("ignora a primeira instalação sem controlador anterior", async () => {
    const s = setup(true);
    s.workers.controller = null;
    render(<PwaUpdateNotice />);
    await flush();
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("detecta worker instalado depois da montagem", async () => {
    const s = setup();
    render(<PwaUpdateNotice />);
    await flush();
    act(() => {
      s.registration.waiting = {};
      s.installing.dispatchEvent(new Event("statechange"));
    });
    expect(screen.getByRole("status")).toBeTruthy();
  });
  it("limita verificações por foco e conexão e não verifica offline", async () => {
    const s = setup();
    let now = 100_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    render(<PwaUpdateNotice />);
    await flush();
    s.network.onLine = false;
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(s.registration.update).not.toHaveBeenCalled();
    s.network.onLine = true;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
      window.dispatchEvent(new Event("focus"));
    });
    expect(s.registration.update).toHaveBeenCalledOnce();
    now += 60_000;
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(s.registration.update).toHaveBeenCalledTimes(2);
  });
  it("informa falha de verificação e recupera após nova tentativa", async () => {
    const s = setup();
    let now = 100_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    s.registration.update.mockRejectedValueOnce(new Error("rede"));
    render(<PwaUpdateNotice />);
    await flush();
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    expect(screen.getByText(/Não foi possível verificar/)).toBeTruthy();
    now += 60_000;
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("permite tentar novamente pelo teclado ou toque sem aguardar o intervalo", async () => {
    const s = setup();
    s.registration.update.mockRejectedValueOnce(new Error("rede"));
    render(<PwaUpdateNotice />);
    await flush();
    await act(async () => {
      window.dispatchEvent(new Event("focus"));
    });
    const retry = screen.getByRole("button", { name: "Tentar verificar novamente" });
    await act(async () => {
      fireEvent.click(retry);
    });
    expect(s.registration.update).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("descarta falha antiga após controllerchange e remove listeners ao desmontar", async () => {
    const s = setup();
    let reject!: (error: Error) => void;
    s.registration.update.mockReturnValueOnce(
      new Promise((_, fail) => {
        reject = fail;
      }),
    );
    const view = render(<PwaUpdateNotice />);
    await flush();
    act(() => {
      window.dispatchEvent(new Event("focus"));
    });
    act(() => {
      s.workers.dispatchEvent(new Event("controllerchange"));
    });
    await act(async () => {
      reject(new Error("antiga"));
    });
    expect(screen.queryByRole("status")).toBeNull();
    view.unmount();
    window.dispatchEvent(new Event("focus"));
    expect(s.registration.update).toHaveBeenCalledOnce();
  });
  it("tenta obter registro novamente após falha inicial", async () => {
    const s = setup();
    s.workers.getRegistration.mockRejectedValueOnce(new Error("registro"));
    render(<PwaUpdateNotice />);
    await flush();
    expect(screen.getByText(/Não foi possível verificar/)).toBeTruthy();
    await act(async () => {
      window.dispatchEvent(new Event("online"));
    });
    expect(s.registration.update).toHaveBeenCalledOnce();
    expect(screen.queryByRole("status")).toBeNull();
  });
});

it("restaura foco quando a troca de controlador remove o aviso", async () => {
  const s = setup(true);
  render(
    <>
      <button type="button">Área anterior</button>
      <PwaUpdateNotice />
    </>,
  );
  await flush();
  const previous = screen.getByRole("button", { name: "Área anterior" });
  const dismiss = screen.getByRole("button", { name: "Avisar depois" });
  previous.focus();
  dismiss.focus();
  expect(dismiss).toHaveFocus();
  s.registration.waiting = null;
  act(() => {
    s.workers.dispatchEvent(new Event("controllerchange"));
  });
  await flush();
  expect(previous).toHaveFocus();
  expect(screen.queryByRole("status")).toBeNull();
});
