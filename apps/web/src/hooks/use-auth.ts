import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { requiredTotpFactor } from "@/services/auth/passkeys";
import { authService } from "@/services/auth/auth-service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { clearSensitiveQueries } from "@/services/query-client";
import { LEGACY_SESSION_INVALIDATED, verifyLegacySession } from "@/services/auth/legacy-session";

type AuthSession = Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"];
const hasSupabaseConfig = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY),
);

export function useAuth() {
  const queryClient = useQueryClient();
  const [authReady, setAuthReady] = useState(false);
  const [verificationUnavailable, setVerificationUnavailable] = useState(false);
  const [session, setSession] = useState<AuthSession>(null);
  const confirmed = useRef<AuthSession>(null);

  useEffect(() => {
    let mounted = true;
    let generation = 0;
    let retry: AuthSession = null;
    const expose = (value: AuthSession) => {
      confirmed.current = value;
      setSession(value);
      queryClient.setQueryData(["session"], value);
    };

    if (!hasSupabaseConfig) {
      retry = null;
      setVerificationUnavailable(false);
      expose(null);
      queryClient.setQueryData(["session"], null);
      setAuthReady(true);
      return () => {
        mounted = false;
      };
    }

    const onInvalidated = () => {
      generation++;
      retry = null;
      if (!mounted) return;
      confirmed.current = null;
      setSession(null);
      setAuthReady(true);
      queryClient.clear();
      queryClient.setQueryData(["session"], null);
    };
    window.addEventListener(LEGACY_SESSION_INVALIDATED, onInvalidated);

    const verifySession = async (candidate: AuthSession, ticket: number) => {
      if (!mounted || ticket !== generation) return;
      if (!candidate) {
        expose(null);
        setAuthReady(true);
        queryClient.setQueryData(["session"], null);
        return;
      }
      let verified = false;
      try {
        // Sessões com TOTP pendente não liberam a interface protegida.
        const factor = await requiredTotpFactor();
        if (!mounted || ticket !== generation) return;
        if (factor) {
          expose(null);
          setAuthReady(true);
          queryClient.setQueryData(["session"], null);
          return;
        }
        verified = await verifyLegacySession(
          candidate.user.id,
          () => mounted && ticket === generation,
          candidate.access_token,
        );
      } catch {
        // Falha de transporte não revoga a sessão mantida pelo SDK.
        if (mounted && ticket === generation) {
          retry = candidate;
          setVerificationUnavailable(true);
        }
      }
      if (!mounted || ticket !== generation) return;
      if (!verified) {
        expose(null);
        setAuthReady(true);
        queryClient.setQueryData(["session"], null);
        return;
      }
      retry = null;
      setVerificationUnavailable(false);
      expose(candidate);
      setAuthReady(true);
      queryClient.setQueryData(["session"], candidate);
    };
    const applySession = async (candidate: AuthSession, ticket: number) => {
      if (!mounted || ticket !== generation) return;
      if (!candidate) return verifySession(null, ticket);
      // Cada evento pode iniciar uma verificação pendente. O prazo encerra
      // apenas a espera visual; a sessão continua sujeita à confirmação.
      const timeout = window.setTimeout(() => {
        if (!mounted || ticket !== generation) return;
        expose(null);
        setAuthReady(true);
        setVerificationUnavailable(true);
      }, 2500);
      try {
        await verifySession(candidate, ticket);
      } finally {
        window.clearTimeout(timeout);
      }
    };
    const initialTicket = ++generation;
    // O timeout encerra apenas a espera visual. Uma resposta tardia ainda pode
    // ser verificada se nenhuma transição de sessão invalidou a geração inicial.
    let initialTimeout = window.setTimeout(() => {
      if (mounted && initialTicket === generation) void applySession(null, initialTicket);
    }, 2500);
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        return applySession(data.session, initialTicket).finally(() => {
          if (initialTicket === generation) window.clearTimeout(initialTimeout);
        });
      })
      .catch(() => {
        if (mounted && initialTicket === generation) {
          window.clearTimeout(initialTimeout);
          setSession(null);
          setAuthReady(true);
          queryClient.setQueryData(["session"], null);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "INITIAL_SESSION") {
        // Só a geração inicial pode aceitar este evento. Logout e troca de
        // identidade invalidam também uma inicialização ainda pendente.
        if (generation !== initialTicket || confirmed.current) return;
        const ticket = ++generation;
        window.clearTimeout(initialTimeout);
        if (nextSession) setAuthReady(false);
        initialTimeout = window.setTimeout(() => {
          if (mounted && ticket === generation) void applySession(null, ticket);
        }, 2500);
        window.setTimeout(() => {
          void applySession(nextSession, ticket).finally(() => {
            if (ticket === generation) window.clearTimeout(initialTimeout);
          });
        }, 0);
        return;
      }
      if (
        event !== "SIGNED_IN" &&
        event !== "SIGNED_OUT" &&
        event !== "USER_UPDATED" &&
        event !== "TOKEN_REFRESHED" &&
        event !== "MFA_CHALLENGE_VERIFIED"
      )
        return;
      const ticket = ++generation;
      retry = null;
      setVerificationUnavailable(false);
      // Durante atualização da mesma identidade, preserve a interface já confirmada enquanto revalida.
      const keep =
        (event === "TOKEN_REFRESHED" || event === "MFA_CHALLENGE_VERIFIED") &&
        !!nextSession &&
        confirmed.current?.user.id === nextSession.user.id;
      if (!keep) {
        // Uma nova entrada, saída ou troca de identidade encerra o acesso ao cache anterior.
        if (
          event === "SIGNED_IN" ||
          event === "SIGNED_OUT" ||
          confirmed.current?.user.id !== nextSession?.user.id
        ) {
          clearSensitiveQueries(queryClient);
          // Perfis também pertencem à identidade. A empresa igual não torna
          // permissões de outro usuário reutilizáveis durante a nova verificação.
          queryClient.removeQueries({ queryKey: ["profile"] });
        }
        expose(null);
        setAuthReady(!nextSession);
      }
      // getUser fora do callback evita bloquear o lock interno do Supabase.
      window.setTimeout(() => {
        void applySession(nextSession, ticket);
      }, 0);
    });

    const onOnline = () => {
      if (!retry) return;
      const candidate = retry;
      retry = null;
      void applySession(candidate, ++generation);
    };
    window.addEventListener("online", onOnline);
    return () => {
      mounted = false;
      window.clearTimeout(initialTimeout);
      window.removeEventListener("online", onOnline);
      generation++;
      window.removeEventListener(LEGACY_SESSION_INVALIDATED, onInvalidated);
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

      return authService.getProfile(user.id);
    },
    enabled: authReady && !!user?.id,
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: "always",
    retry: false,
  });

  const permissions = isProfileError ? [] : (profileData?.permissions ?? []);

  const profile = isProfileError ? undefined : profileData;

  // A fronteira de empresa é limpa sincronamente pelo assinante do QueryClient.
  const loading = !authReady || (!!user && isProfileLoading);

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
    hasProfileError: isProfileError,
    verificationUnavailable,
  };
}
