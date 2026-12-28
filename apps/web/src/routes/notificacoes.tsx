import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Check, Settings } from "lucide-react";
import type { NotificationPreferences } from "@dz23/contracts";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/services/api-client";
import { changePushSubscription, notifications } from "@/services/notifications";

export const Route = createFileRoute("/notificacoes")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: NotificationsPage,
});

function errorMessage(error: unknown) {
  if (error instanceof ApiClientError) {
    if (error.kind === "forbidden") return "Você não possui permissão para esta operação.";
    if (error.kind === "unauthorized") return "Sua sessão expirou. Entre novamente.";
    if (error.kind === "offline") return "Sem conexão. Tente novamente quando estiver online.";
    if (error.kind === "not_found" || error.kind === "unavailable")
      return "Indisponível até a homologação da integração.";
  }
  return "Não foi possível concluir a solicitação. Tente novamente.";
}

export function NotificationsPage() {
  const { user, profile, loading, permissions, isAdmin } = useAuth();
  if (loading) return <p role="status">Carregando identidade…</p>;
  if (!user || !profile?.company_id || (!isAdmin && !permissions.includes("notificacoes.proprias")))
    return <p role="alert">Você não possui permissão para acessar as notificações.</p>;
  return (
    <NotificationsContent
      key={`${user.id}:${profile.company_id}`}
      scope={[user.id, profile.company_id]}
    />
  );
}

function NotificationsContent({ scope }: { scope: string[] }) {
  const [tab, setTab] = useState<"lista" | "preferencias">("lista");
  const client = useQueryClient();
  const listKey = ["notificacoes", ...scope];
  const preferencesKey = ["notificacoes-preferencias", ...scope];
  const list = useInfiniteQuery({
    queryKey: listKey,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => notifications.list(pageParam),
    getNextPageParam: (page) => page.proximo_cursor ?? undefined,
    enabled: tab === "lista",
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
  const preferences = useQuery({
    queryKey: preferencesKey,
    queryFn: () => notifications.preferences(),
    enabled: tab === "preferencias",
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
  const read = useMutation({
    mutationFn: notifications.markRead,
    onSuccess: () => client.invalidateQueries({ queryKey: listKey }),
  });
  const save = useMutation({
    mutationFn: notifications.savePreferences,
    onSuccess: (data) => client.setQueryData(preferencesKey, data),
  });
  const push = useMutation({
    mutationFn: ({ enabled, key }: { enabled: boolean; key: string }) =>
      changePushSubscription(enabled, key),
    onSuccess: () => client.invalidateQueries({ queryKey: preferencesKey }),
  });
  const items = list.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <section className="mx-auto max-w-4xl space-y-6" aria-labelledby="notifications-title">
      <header className="space-y-2 border-b pb-5">
        <h1 id="notifications-title" className="text-3xl font-semibold tracking-tight">
          Notificações
        </h1>
        <p className="text-muted-foreground">Acompanhe atualizações e ajuste seus avisos.</p>
      </header>
      <div className="flex flex-wrap gap-2" aria-label="Visualização de notificações">
        <Button
          variant={tab === "lista" ? "default" : "outline"}
          aria-pressed={tab === "lista"}
          onClick={() => setTab("lista")}
        >
          <Bell aria-hidden="true" /> Central
        </Button>
        <Button
          variant={tab === "preferencias" ? "default" : "outline"}
          aria-pressed={tab === "preferencias"}
          onClick={() => setTab("preferencias")}
        >
          <Settings aria-hidden="true" /> Preferências
        </Button>
      </div>
      {tab === "lista" ? (
        <div className="space-y-3">
          {list.isLoading && <p role="status">Carregando notificações…</p>}
          {list.isError && (
            <div role="alert">
              <p>{errorMessage(list.error)}</p>
              <Button variant="outline" onClick={() => void list.refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}
          {read.isError && <p role="alert">{errorMessage(read.error)}</p>}
          {list.isSuccess && items.length === 0 && (
            <p role="status">Nenhuma notificação por enquanto.</p>
          )}
          {items.map((item) => (
            <article key={item.id} className="space-y-2 rounded-md border bg-card p-4">
              <h2 className="font-semibold">{item.titulo}</h2>
              <p className="text-sm">{item.descricao}</p>
              <time className="block text-sm text-muted-foreground" dateTime={item.criada_em}>
                {new Date(item.criada_em).toLocaleString("pt-BR")}
              </time>
              {item.lida_em ? (
                <span className="text-sm text-muted-foreground">Lida</span>
              ) : (
                <Button
                  variant="outline"
                  disabled={read.isPending}
                  onClick={() => read.mutate(item.id)}
                >
                  <Check aria-hidden="true" /> Marcar como lida
                </Button>
              )}
            </article>
          ))}
          {list.hasNextPage && (
            <Button
              variant="outline"
              disabled={list.isFetchingNextPage}
              onClick={() => void list.fetchNextPage()}
            >
              Carregar mais
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {preferences.isLoading && <p role="status">Carregando preferências…</p>}
          {preferences.isError && (
            <div role="alert">
              <p>{errorMessage(preferences.error)}</p>
              <Button variant="outline" onClick={() => void preferences.refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}
          {preferences.data && (
            <PreferencesForm
              key={JSON.stringify(preferences.data)}
              data={preferences.data}
              saving={save.isPending}
              onSave={(tipos) => save.mutate(tipos)}
            />
          )}
          {save.isError && <p role="alert">{errorMessage(save.error)}</p>}
          {save.isSuccess && <p role="status">Preferências salvas.</p>}
          {preferences.data && (
            <div className="space-y-2 rounded-md border p-4">
              <h2 className="font-semibold">Notificações neste dispositivo</h2>
              <p className="text-sm text-muted-foreground">
                Os avisos push têm conteúdo neutro. No iPhone, instale o aplicativo na tela inicial
                para receber avisos.
              </p>
              {preferences.data.push_disponivel && preferences.data.chave_publica_push ? (
                <Button
                  variant="outline"
                  disabled={push.isPending}
                  onClick={() =>
                    push.mutate({
                      enabled: !preferences.data.inscricao_ativa,
                      key: preferences.data.chave_publica_push!,
                    })
                  }
                >
                  {preferences.data.inscricao_ativa ? "Desativar push" : "Ativar push"}
                </Button>
              ) : (
                <p role="status">Push indisponível até a homologação da integração.</p>
              )}
              {push.isError && (
                <p role="alert">
                  {push.error instanceof ApiClientError
                    ? errorMessage(push.error)
                    : push.error.message}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function PreferencesForm({
  data,
  saving,
  onSave,
}: {
  data: NotificationPreferences;
  saving: boolean;
  onSave: (tipos: { id: string; habilitado: boolean }[]) => void;
}) {
  const [types, setTypes] = useState(data.tipos.map(({ id, habilitado }) => ({ id, habilitado })));
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(types);
      }}
    >
      <h2 className="text-xl font-semibold">Tipos de aviso</h2>
      {data.tipos.length === 0 && <p role="status">Nenhuma preferência disponível.</p>}
      {data.tipos.map((type) => (
        <label key={type.id} className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={types.find((item) => item.id === type.id)?.habilitado ?? false}
            onChange={(event) =>
              setTypes((current) =>
                current.map((item) =>
                  item.id === type.id ? { ...item, habilitado: event.target.checked } : item,
                ),
              )
            }
          />
          {type.rotulo}
        </label>
      ))}
      {data.tipos.length > 0 && (
        <Button type="submit" disabled={saving}>
          Salvar preferências
        </Button>
      )}
    </form>
  );
}
