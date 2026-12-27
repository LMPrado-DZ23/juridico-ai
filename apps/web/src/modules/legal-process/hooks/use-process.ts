import { useEffect, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  processService,
  ProcessMutationUncertainError,
  type ProcessRequestScope,
} from "../services/process-service";
import { ProcessFilters, ProcessFormData } from "../types";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { ApiClientError } from "@/services/api-client";

export function useProcessIdentity() {
  const { user, profile, loading, isAuthenticated, hasProfileError } = useAuth();
  const valid =
    !loading &&
    isAuthenticated &&
    !hasProfileError &&
    Boolean(user?.id && profile?.company_id && profile.id === user.id);
  return {
    userId: valid ? (user?.id ?? null) : null,
    companyId: valid ? (profile?.company_id ?? null) : null,
    ready: valid,
  };
}

// A identidade capturada muda de geração mesmo em uma troca A -> B -> A.
function useProcessBoundary() {
  const { userId, companyId, ready } = useProcessIdentity();
  const generation = useMemo(
    () => ({ userId, companyId, ready, mutations: new Set<AbortController>() }),
    [userId, companyId, ready],
  );
  const current = useRef(generation);
  current.current = generation;
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const mutations = generation.mutations;
    return () => {
      mounted.current = false;
      for (const controller of mutations) controller.abort();
      mutations.clear();
    };
  }, [generation]);

  async function run<T>(
    signal: AbortSignal | undefined,
    operation: (scope: ProcessRequestScope) => Promise<T>,
  ): Promise<T> {
    if (!generation.ready || !generation.userId || !generation.companyId)
      throw new ApiClientError("unauthorized", "Identidade do processo indisponível.", 401);
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (!mounted.current || signal?.aborted || current.current !== generation) abort();
    signal?.addEventListener("abort", abort, { once: true });
    generation.mutations.add(controller);
    try {
      if (controller.signal.aborted) throw new ApiClientError("aborted", "Solicitação cancelada.");
      const result = await operation({
        userId: generation.userId,
        companyId: generation.companyId,
        signal: controller.signal,
      });
      if (controller.signal.aborted || current.current !== generation)
        throw new ApiClientError("aborted", "A identidade do processo mudou.");
      return result;
    } catch (error) {
      if (controller.signal.aborted || current.current !== generation)
        throw new ApiClientError("aborted", "A identidade do processo mudou.");
      throw error;
    } finally {
      signal?.removeEventListener("abort", abort);
      generation.mutations.delete(controller);
    }
  }
  return { userId, companyId, ready, run };
}

export function useProcesses(filters: ProcessFilters = {}, enabled = true) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["processes", userId, companyId, filters],
    queryFn: ({ signal }) => {
      if (!enabled)
        throw new ApiClientError("forbidden", "Consulta de processos desabilitada.", 403);
      return run(signal, (scope) => processService.listProcesses(filters, scope));
    },
    enabled: enabled && ready,
  });
}

export function useProcessListPage(filters: ProcessFilters, scope: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  const validScope = ready && scope === `${userId}:${companyId}`;
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["processes", "list-page", validScope ? scope : null, filters],
    queryFn: ({ signal }) => {
      if (!validScope)
        throw new ApiClientError("unauthorized", "Identidade do processo indisponível.", 401);
      return run(signal, (identity) => processService.listProcessPage(filters, identity));
    },
    enabled: validScope,
  });
}

export function useProcessSearch(term: string, scope: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  const validScope = ready && scope === `${userId}:${companyId}` && term.length >= 3;
  return useQuery({
    queryKey: ["process-search", validScope ? scope : null, term],
    queryFn: ({ signal }) =>
      run(signal, (identity) => processService.searchProcesses(term, identity)),
    enabled: validScope,
    gcTime: 0,
    retry: false,
  });
}

export function useConfirmedDeadlines(caseId: string, offset: number) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  const client = useQueryClient();
  const scope = [userId, companyId].join(":");
  const query = useQuery({
    queryKey: ["confirmed-deadlines", scope, caseId, offset],
    queryFn: ({ signal }) =>
      run(signal, (identity) => processService.confirmedDeadlines(caseId, offset, identity)),
    enabled: ready && Boolean(caseId),
    retry: false,
  });
  const action = useMutation({
    mutationFn: (input: { id: string; date: string } | { revoke: string }) =>
      run(undefined, (identity) =>
        "revoke" in input
          ? processService.revokeDeadline(caseId, input.revoke, identity)
          : processService.confirmDeadline(
              caseId,
              {
                id: input.id,
                due_date: input.date,
                confirmed: true,
              },
              identity,
            ),
      ),
    retry: false,
    onError: () => {
      // A resposta pode ter se perdido após a gravação. Reconsultar antes de repetir.
      void client.invalidateQueries({ queryKey: ["confirmed-deadlines", scope, caseId] });
      void client.invalidateQueries({ queryKey: ["processes", "list-page", scope] });
      void client.invalidateQueries({ queryKey: ["processes", userId, companyId] });
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["confirmed-deadlines", scope, caseId] });
      void client.invalidateQueries({ queryKey: ["processes", "list-page", scope] });
      void client.invalidateQueries({ queryKey: ["processes", userId, companyId] });
    },
  });
  return { query, action };
}

export function useProcess(id: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted", "invalid_response"].includes(
          error.kind,
        )
      ) && count < 2,
    queryKey: ["process", userId, companyId, id],
    queryFn: ({ signal }) => {
      if (!id) throw new ApiClientError("validation", "Identificador indisponível.");
      return run(signal, (scope) => processService.getProcess(id, scope));
    },
    enabled: ready && Boolean(id),
  });
}

export function useProcessParties(processId: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["process-parties", userId, companyId, processId],
    queryFn: ({ signal }) => {
      if (!processId) throw new ApiClientError("validation", "Identificador indisponível.");
      return run(signal, (scope) => processService.getParties(processId, scope));
    },
    enabled: ready && Boolean(processId),
  });
}

export function useProcessEvents(processId: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["process-events", userId, companyId, processId],
    queryFn: ({ signal }) => {
      if (!processId) throw new ApiClientError("validation", "Identificador indisponível.");
      return run(signal, (scope) => processService.getEvents(processId, scope));
    },
    enabled: ready && Boolean(processId),
  });
}

export function useProcessReminders(processId: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["process-reminders", userId, companyId, processId],
    queryFn: ({ signal }) => {
      if (!processId) throw new ApiClientError("validation", "Identificador indisponível.");
      return run(signal, (scope) => processService.getReminders(processId, scope));
    },
    enabled: ready && Boolean(processId),
  });
}

export function useProcessFees(processId: string) {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["process-fees", userId, companyId, processId],
    queryFn: ({ signal }) => {
      if (!processId) throw new ApiClientError("validation", "Identificador indisponível.");
      return run(signal, (scope) => processService.getFees(processId, scope));
    },
    enabled: ready && Boolean(processId),
  });
}

function useProcessLookup(kind: "subjects" | "classes" | "clients") {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    queryKey: ["process-lookup", kind, userId, companyId],
    enabled: ready,
    retry: false,
    placeholderData: undefined,
    queryFn: ({ signal }) =>
      run(signal, (scope) => {
        if (kind === "subjects") return processService.getSubjects(scope);
        if (kind === "classes") return processService.getClasses(scope);
        return processService.getClients(scope);
      }),
  });
}

export function useProcessSubjects() {
  return useProcessLookup("subjects");
}
export function useProcessClasses() {
  return useProcessLookup("classes");
}
export function useProcessClients() {
  return useProcessLookup("clients");
}

export function useProcessResponsibles() {
  const { userId, companyId, ready, run } = useProcessBoundary();
  return useQuery({
    retry: (count, error) =>
      !(
        error instanceof ApiClientError &&
        ["unavailable", "unauthorized", "forbidden", "aborted"].includes(error.kind)
      ) && count < 2,
    queryKey: ["process-responsibles", userId, companyId],
    enabled: ready,
    queryFn: ({ signal }) => run(signal, (scope) => processService.getResponsibles(scope)),
  });
}

// A resposta só contém operações cuja identidade foi confirmada pelo servidor.
export function useProcessReconciliation() {
  const { userId, companyId, run } = useProcessBoundary();
  const acknowledge = useAcknowledgeProcessReceipt();
  const query = useQuery({
    queryKey: ["process-reconciliation", userId, companyId],
    // A UI solicita a verificação explicitamente, preservando o resultado terminal.
    enabled: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    placeholderData: undefined,
    queryFn: ({ signal }) => run(signal, (scope) => processService.reconcile(scope)),
  });
  return { ...query, acknowledge: acknowledge.mutateAsync };
}

export function useAcknowledgeProcessReceipt() {
  const { userId, companyId, run } = useProcessBoundary();
  const queryClient = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: (operationId: string) =>
      run(undefined, (scope) => processService.acknowledge(scope, operationId)),
    onSuccess: (_data, operationId) => {
      queryClient.setQueryData<Array<{ operacao_id: string; estado: string }>>(
        ["process-reconciliation", userId, companyId],
        (previous) => previous?.filter((item) => item.operacao_id !== operationId),
      );
    },
  });
}

export function useCreateProcess() {
  const { run } = useProcessBoundary();
  const queryClient = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: (data: ProcessFormData) =>
      run(undefined, (scope) => processService.createProcess(data, scope)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      toast.success("Processo cadastrado com sucesso");
    },
    onError: (error: unknown) => {
      if (error instanceof ProcessMutationUncertainError) {
        toast.error("Resultado incerto", { description: error.message });
        return;
      }
      if (error instanceof ApiClientError && error.kind === "aborted") return;
      toast.error("Erro ao cadastrar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useUpdateProcess() {
  const { userId, companyId, run } = useProcessBoundary();
  const queryClient = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: ({ id, data }: { id: string; data: Partial<ProcessFormData> }) =>
      run(undefined, (scope) => processService.updateProcess(id, data, scope)),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["process", userId, companyId, data.id] });
      toast.success("Processo atualizado com sucesso");
    },
    onError: (error: unknown) => {
      if (error instanceof ProcessMutationUncertainError) {
        toast.error("Resultado incerto", { description: error.message });
        return;
      }
      if (error instanceof ApiClientError && error.kind === "aborted") return;
      toast.error("Erro ao atualizar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useArchiveProcess() {
  const { userId, companyId, run } = useProcessBoundary();
  const queryClient = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: (id: string) => run(undefined, (scope) => processService.archiveProcess(id, scope)),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["process", userId, companyId, id] });
      toast.success("Processo arquivado com sucesso");
    },
    onError: (error: unknown) => {
      if (error instanceof ProcessMutationUncertainError) {
        toast.error("Resultado incerto", { description: error.message });
        return;
      }
      if (error instanceof ApiClientError && error.kind === "aborted") return;
      toast.error("Erro ao arquivar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}

export function useReactivateProcess() {
  const { userId, companyId, run } = useProcessBoundary();
  const queryClient = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: (id: string) =>
      run(undefined, (scope) => processService.reactivateProcess(id, scope)),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["processes"] });
      queryClient.invalidateQueries({ queryKey: ["process", userId, companyId, id] });
      toast.success("Processo reativado com sucesso");
    },
    onError: (error: unknown) => {
      if (error instanceof ProcessMutationUncertainError) {
        toast.error("Resultado incerto", { description: error.message });
        return;
      }
      if (error instanceof ApiClientError && error.kind === "aborted") return;
      toast.error("Erro ao reativar processo", {
        description: error instanceof Error ? error.message : "Falha desconhecida.",
      });
    },
  });
}
