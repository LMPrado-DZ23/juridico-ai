import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  auth: {
    user: { id: "a" },
    profile: { id: "a", company_id: "company-a" },
    loading: false,
    isAuthenticated: true,
    hasProfileError: false,
  },
  subjects: vi.fn(),
  classes: vi.fn(),
  clients: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => state.auth }));
vi.mock("../src/modules/legal-process/services/process-service", () => ({
  processService: {
    getSubjects: state.subjects,
    getClasses: state.classes,
    getClients: state.clients,
  },
  ProcessMutationUncertainError: class extends Error {},
}));
import {
  useProcessSubjects,
  useProcessClasses,
  useProcessClients,
} from "../src/modules/legal-process/hooks/use-process";

afterEach(() => {
  cleanup();
  state.auth.user = { id: "a" };
  state.auth.profile = { id: "a", company_id: "company-a" };
  state.auth.isAuthenticated = true;
  for (const fn of [state.subjects, state.classes, state.clients]) fn.mockReset();
});

it("bloqueia refetch sem identidade e descarta dados após troca de empresa", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  let finish!: (value: unknown) => void;
  state.clients
    .mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    )
    .mockResolvedValueOnce([{ id: "b", name: "B" }]);
  state.subjects.mockResolvedValue([]);
  state.classes.mockResolvedValue([]);
  const view = renderHook(
    () => {
      const subjects = useProcessSubjects();
      const classes = useProcessClasses();
      const clients = useProcessClients();
      return { subjects, classes, clients, data: clients.data };
    },
    { wrapper },
  );
  await waitFor(() => expect(state.clients).toHaveBeenCalledOnce());
  const signal = state.clients.mock.calls[0]?.[0].signal as AbortSignal;
  state.auth.profile = { id: "a", company_id: "company-b" };
  view.rerender();
  expect(signal.aborted).toBe(true);
  await waitFor(() => expect(view.result.current.data).toEqual([{ id: "b", name: "B" }]));
  await act(async () => {
    finish([{ id: "a", name: "A" }]);
  });
  expect(view.result.current.data).toEqual([{ id: "b", name: "B" }]);
  state.auth.profile = { id: "different", company_id: "company-b" };
  view.rerender();
  expect(view.result.current.data).toBeUndefined();
  const calls = state.clients.mock.calls.length;
  await act(async () => {
    await view.result.current.clients.refetch();
  });
  expect(state.clients).toHaveBeenCalledTimes(calls);
  view.unmount();
  client.clear();
});
