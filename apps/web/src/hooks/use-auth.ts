import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  SessionContextSchema,
  verifySessionSubject,
  permissionsFromScopes,
} from "@/services/auth-context";
import { apiRequest } from "@/services/api-client";

type AuthSession = Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"];
const hasSupabaseConfig = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY),
);

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms)),
  ]);
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AuthSession>(null);
  const lastCompanyId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    let mounted = true;

    if (!hasSupabaseConfig) {
      setSession(null);
      queryClient.setQueryData(["session"], null);
      setAuthReady(true);
      return () => {
        mounted = false;
      };
    }

    withTimeout(
      supabase.auth.getSession().then(({ data, error }) => {
        if (error) throw error;
        return data.session;
      }),
      2500,
      null,
    )
      .then((initialSession) => {
        if (!mounted) return;
        setSession(initialSession);
        queryClient.setQueryData(["session"], initialSession);
      })
      .catch(() => {
        if (!mounted) return;
        // Falha fechada: sem sessão confirmada, nada é liberado.
        setSession(null);
        queryClient.setQueryData(["session"], null);
      })
      .finally(() => {
        if (mounted) setAuthReady(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (
        event !== "INITIAL_SESSION" &&
        event !== "SIGNED_IN" &&
        event !== "SIGNED_OUT" &&
        event !== "USER_UPDATED" &&
        event !== "TOKEN_REFRESHED"
      )
        return;
      setSession(nextSession);
      setAuthReady(true);
      queryClient.setQueryData(["session"], nextSession);
      window.setTimeout(() => {
        if (nextSession?.user?.id) {
          queryClient.invalidateQueries({ queryKey: ["profile", nextSession.user.id] });
        } else {
          queryClient.removeQueries({ queryKey: ["profile"] });
          queryClient.removeQueries({ queryKey: ["permissions"] });
          queryClient.removeQueries({ queryKey: ["feature-flags"] });
          // Dados do Portal são sensíveis à sessão e ao grant atual; nunca
          // podem sobreviver a logout/reautenticação no mesmo QueryClient.
          queryClient.removeQueries({ queryKey: ["portal-summary"] });
          queryClient.removeQueries({ queryKey: ["portal-processes"] });
        }
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);

  const user = session?.user ?? null;

  const {
    data: context,
    isLoading: isProfileLoading,
    isError: isProfileError,
  } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async ({ signal }) => {
      const result = await apiRequest("/api/v1/auth/session", {
        schema: SessionContextSchema,
        signal,
      });
      return verifySessionSubject(result, user?.id);
    },
    enabled: authReady && !!user?.id,
    staleTime: 0,
    retry: false,
  });
  // Empresa e escopos vêm exclusivamente da associação autorizada pela API.
  const profile =
    context && !isProfileError
      ? {
          id: context.subject,
          email: user?.email,
          full_name:
            typeof user?.user_metadata?.full_name === "string"
              ? user.user_metadata.full_name
              : undefined,
          avatar_url: undefined as string | undefined,
          company_id: context.tenant_id,
          role_id: context.role,
          role: { name: context.role },
        }
      : null;
  const scopes = profile ? (context?.scopes ?? []) : [];
  // Compatibilidade limitada às operações de processos cobertas pela API.
  const permissions = permissionsFromScopes(scopes);

  // Troca de empresa: limpa todo o cache de dados para não vazar informação entre empresas.
  useEffect(() => {
    const companyId = profile?.company_id ?? null;
    if (lastCompanyId.current === undefined) {
      // A ausência inicial do perfil faz parte da hidratação da sessão, não
      // representa uma troca de empresa. Registre somente a primeira empresa
      // autenticada para evitar invalidar queries recém-montadas.
      if (companyId !== null) lastCompanyId.current = companyId;
      return;
    }
    if (lastCompanyId.current !== companyId) {
      lastCompanyId.current = companyId;
      // Troca de empresa invalida dados de negócio, mas não pode remover o
      // próprio perfil/permissões que determinaram a empresa atual. Limpar o
      // QueryClient inteiro fazia o perfil alternar entre null e a empresa
      // autenticada, mantendo telas protegidas em carregamento infinito.
      const identityQueries = new Set(["session", "profile", "permissions", "feature-flags"]);
      queryClient.removeQueries({
        predicate: (query) => !identityQueries.has(String(query.queryKey[0] ?? "")),
      });
      queryClient.setQueryData(["session"], session);
    }
  }, [profile?.company_id, queryClient, session]);

  const loading = !authReady || (!!user && isProfileLoading);

  const isAdmin =
    profile?.role?.name === "admin_empresa" ||
    profile?.role?.name === "SUPER_ADMIN" ||
    profile?.role?.name === "Super Admin" ||
    profile?.role?.name === "ADMINISTRADOR" ||
    profile?.role?.name === "Administrador";

  return {
    user,
    profile,
    loading,
    isAuthenticated: !!user,
    isAdmin,
    permissions,
    // Sinaliza falha de carregamento: a interface deve tratar como acesso negado, não como liberado.
    hasProfileError: isProfileError,
  };
}
