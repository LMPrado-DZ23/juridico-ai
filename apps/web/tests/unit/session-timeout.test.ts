import { afterEach, expect, it, vi } from "vitest";
import { withSessionTimeout } from "@/services/auth/session-timeout";
afterEach(() => vi.useRealTimers());
it("encerra a espera de uma leitura de sessão travada", async () => {
  vi.useFakeTimers();
  const result = withSessionTimeout(new Promise<never>(() => {}), 20);
  const assertion = expect(result).rejects.toThrow("Tempo limite");
  await vi.advanceTimersByTimeAsync(20);
  await assertion;
});
it("propaga a leitura concluída sem repetir a operação", async () => {
  const read = vi.fn().mockResolvedValue("sessão");
  expect(await withSessionTimeout(read())).toBe("sessão");
  expect(read).toHaveBeenCalledOnce();
});
