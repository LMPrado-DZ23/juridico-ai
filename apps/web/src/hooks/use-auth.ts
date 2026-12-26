import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

type AuthSession = Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"];
type AuthProfile = {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  company_id: string;
  role_id: string;
  role?: { name?: string | null } | null;
};
type ProfileQueryResult = { data: AuthProfile | null; error: Error | null };
type PermissionQueryResult = {
  data: Array<{ permissions?: { name?: string | null } | null }> | null;
  error: Error | null;
};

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
    data: profileData,
    isLoading: isProfileLoading,
    isError: isProfileError,
  } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const result = await withTimeout<ProfileQueryResult | null>(
        Promise.resolve(
          supabase
            .from("users")
            .select("*, role:roles(id, name)")
            .eq("id", user.id)
            .maybeSingle() as unknown as Promise<ProfileQueryResult>,
        ),
        3500,
        null,
      );

      // Timeout, erro ou perfil ausente não concedem acesso: o estado de erro é propagado
      // e nenhum perfil substituto é inventado a partir dos metadados da sessão.
      if (!result) throw new Error("PROFILE_TIMEOUT");
      if (result.error) throw result.error;
      return result.data ?? null;
    },
    enabled: authReady && !!user?.id,
    staleTime: 1000 * 60 * 15,
    retry: false,
  });

  const {
    data: permissions = [],
    isLoading: isPermissionsLoading,
    isError: isPermissionsError,
  } = useQuery({
    queryKey: ["permissions", profileData?.role_id],
    queryFn: async () => {
      if (!profileData?.role_id) return [];

      const result = await withTimeout<PermissionQueryResult | null>(
        Promise.resolve(
          supabase
            .from("role_permissions")
            .select("permissions(name)")
            .eq("role_id", profileData.role_id) as unknown as Promise<PermissionQueryResult>,
        ),
        2500,
        null,
      );

      if (!result) throw new Error("PERMISSIONS_TIMEOUT");
      if (result.error) throw result.error;

      const mapped = result.data?.map((p) => p.permissions?.name).filter(Boolean) || [];
      return mapped;
    },
    enabled: !!profileData?.role_id,
    staleTime: 1000 * 60 * 30,
    retry: false,
  });

  const profile = profileData;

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

  const loading =
    !authReady || (!!user && isProfileLoading) || (!!profileData?.role_id && isPermissionsLoading);

  const isAdmin =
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
    hasProfileError: isProfileError || isPermissionsError,
  };
}
