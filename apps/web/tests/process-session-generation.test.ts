import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ controller: new AbortController() }));
vi.mock("@/integrations/supabase/client", () => ({
  legacySessionSignal: () => session.controller.signal,
  supabase: {},
}));
import { createProcessService } from "../src/modules/legal-process/services/process-service";

beforeEach(() => {
  session.controller = new AbortController();
  vi.stubGlobal("crypto", webcrypto);
  sessionStorage.clear();
});
afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

it("não envia intenção anterior após logout e novo login com a mesma identidade", async () => {
  const request = vi.fn();
  const service = createProcessService({ contractApproved: true, request });
  const pending = service.archiveProcess("case-1", { userId: "user-a", companyId: "company-a" });
  const rejected = expect(pending).rejects.toMatchObject({ kind: "aborted" });
  session.controller.abort();
  session.controller = new AbortController();
  await rejected;
  expect(request).not.toHaveBeenCalled();
});
