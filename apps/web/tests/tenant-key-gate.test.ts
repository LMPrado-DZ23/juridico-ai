import { expect, it, vi } from "vitest";
import { KEY_BACKEND_HOMOLOGADO } from "../src/modules/ai/tenant-key/config";
import { tenantKeyService } from "../src/modules/ai/tenant-key/service";

it("mantém o gate real fechado inclusive no modo test", async () => {
  expect(KEY_BACKEND_HOMOLOGADO).toBe(false);
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  try {
    await expect(tenantKeyService.overview("usuario-sintetico")).rejects.toMatchObject({
      kind: "bloqueado",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally {
    fetchSpy.mockRestore();
  }
});
