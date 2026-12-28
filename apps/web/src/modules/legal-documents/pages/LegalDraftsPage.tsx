import { useState } from "react";

import { z } from "zod";
import { InventarioSchema } from "@/modules/legal-process/components/InventoryTab";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { FileCheck2, FileText } from "lucide-react";

import { PermissionGate } from "@/components/auth/PermissionGate";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { Button } from "@/components/ui/button";

import { useOnlineStatus } from "@/hooks/use-online-status";

import { useAuth } from "@/hooks/use-auth";

import { apiRequest } from "@/services/api-client";

import { ManifestSchema } from "@/contracts";

import {
  DraftListSchema,
  HumanDecisionResponseSchema,
  type DraftApiItem,
} from "../contracts/draft";

import { DraftVersionEditor } from "../components/DraftVersionEditor";

import { useUpdateLegalDraft } from "../hooks/useLegalDrafts";

import { Pc16Actions, Pc16Citations } from "../components/Pc16Actions";

import type { ComponentProps } from "react";

export default function LegalDraftsPage({
  initialTab = "pecas",

  editor,
}: {
  initialTab?: "pecas" | "fila";

  editor?: ComponentProps<typeof DraftVersionEditor> & { draftId: string };
}) {
  const { user, profile } = useAuth();
  return (
    <PermissionGate
      permission="draft.view"

      requireAuthenticated

      loadingFallback={<p role="status">Validando acesso às peças e aprovações…</p>}

      fallback={<p role="alert">Você não possui permissão para acessar Peças e Aprovações.</p>}
    >
      <DraftWorkspace
        key={JSON.stringify([user?.id, profile?.company_id])}
        initialTab={initialTab}
        editor={editor}
      />
    </PermissionGate>
  );
}

function DraftWorkspace({
  initialTab,

  editor,
}: {
  initialTab: "pecas" | "fila";

  editor?: ComponentProps<typeof DraftVersionEditor> & { draftId: string };
}) {
  const online = useOnlineStatus();

  const { user, profile, permissions, isAdmin } = useAuth();

  const client = useQueryClient();

  const [selected, setSelected] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [visited, setVisited] = useState<string[]>([]);

  const [dirtyIds, setDirtyIds] = useState<string[]>([]);

  const [pendingSelection, setPendingSelection] = useState<string | null>(null);

  const [manifest, setManifest] = useState<{ draftId: string; id: string } | null>(null);

  const identity = !!user?.id && !!profile?.company_id;

  const queryKey = ["pc16-drafts", user?.id, profile?.company_id];

  const query = useQuery({
    queryKey,

    enabled: identity && online,

    queryFn: async () =>
      DraftListSchema.parse(await apiRequest("/api/v1/minutas", { schema: DraftListSchema })),
  });

  const items = (query.data ?? []).filter(
    (item) => initialTab !== "fila" || item.status === "em_revisao",
  );

  const visible = items.filter((item) =>
    item.title.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")),
  );

  function selectDraft(id: string) {
    setSelected(id);

    setVisited((previous) => (previous.includes(id) ? previous : [...previous, id]));

    setManifest(null);

    setPendingSelection(null);
  }

  function markDirty(id: string, dirty: boolean) {
    setDirtyIds((previous) =>
      dirty
        ? previous.includes(id)
          ? previous
          : [...previous, id]
        : previous.filter((value) => value !== id),
    );
  }

  const invalidate = () => client.invalidateQueries({ queryKey });

  async function approve(
    item: DraftApiItem,

    input: { versao_exata: number; hash_canonico: string; instrucao: string; teses: string },

    key: string,
  ) {
    const result = await apiRequest(`/api/v1/minutas/${encodeURIComponent(item.id)}/aprovacoes`, {
      method: "POST",

      body: input,

      headers: { "Idempotency-Key": key },

      schema: HumanDecisionResponseSchema,
    });

    if (
      result.status !== "aprovado" ||
      result.versao_exata !== input.versao_exata ||
      result.hash_canonico !== input.hash_canonico
    )
      throw new Error("A decisão não corresponde à versão solicitada.");

    await invalidate();
  }

  async function exportDraft(
    item: DraftApiItem,

    input: { versao_exata: number; hash_canonico: string },

    key: string,
  ) {
    const result = await apiRequest(`/api/v1/minutas/${encodeURIComponent(item.id)}/exportacoes`, {
      method: "POST",

      body: input,

      headers: { "Idempotency-Key": key },

      schema: ManifestSchema,
    });

    if (
      result.draftId !== item.id ||
      result.draftVersion !== String(input.versao_exata) ||
      result.canonicalTextHash !== input.hash_canonico
    )
      throw new Error("O manifesto não corresponde à versão solicitada.");

    setManifest({ draftId: item.id, id: result.id });

    await invalidate();
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Documentos / revisão humana
        </p>

        <h1 className="flex items-center gap-3 font-serif text-3xl font-semibold">
          {initialTab === "fila" ? <FileCheck2 aria-hidden /> : <FileText aria-hidden />}

          {initialTab === "fila" ? "Fila de aprovação" : "Minutas jurídicas"}
        </h1>

        <p className="text-muted-foreground">
          Consulte versões, confira as fontes e encaminhe decisões ao serviço autorizado.
        </p>
      </header>

      {!online && (
        <Alert>
          <AlertTitle>Sem conexão</AlertTitle>

          <AlertDescription>As ações estão suspensas até a conexão retornar.</AlertDescription>
        </Alert>
      )}

      {!identity ? (
        <p role="alert">Identidade e empresa precisam estar confirmadas.</p>
      ) : editor && initialTab === "pecas" ? (
        <DraftVersionEditor
          key={`${editor.draftId}:${editor.version}`}

          {...editor}

          canEdit={online && editor.canEdit}
        />
      ) : !online ? (
        <p role="status">Consulta indisponível offline.</p>
      ) : query.isPending ? (
        <p role="status">Carregando minutas…</p>
      ) : query.isError && !query.data ? (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível consultar as minutas</AlertTitle>

          <AlertDescription>
            <Button type="button" variant="outline" onClick={() => void query.refetch()}>
              Tentar novamente
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2fr)]">
          <section className="space-y-3" aria-label="Lista de minutas">
            <label className="block">
              Buscar minutas
              <input
                className="mt-1 block w-full rounded-md border bg-background p-2"

                value={search}

                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            {pendingSelection && (
              <div role="alert" className="space-y-2 rounded-md border p-3">
                <p>
                  Há alterações locais nesta minuta. Deseja trocar de minuta? As alterações
                  permanecem nesta sessão enquanto a lista estiver aberta.
                </p>

                <Button type="button" variant="outline" onClick={() => setPendingSelection(null)}>
                  Continuar editando
                </Button>

                <Button type="button" onClick={() => selectDraft(pendingSelection)}>
                  Confirmar troca
                </Button>
              </div>
            )}

            {visible.length ? (
              <ul className="space-y-2">
                {visible.map((item) => (
                  <li key={item.id}>
                    <Button
                      type="button"

                      aria-pressed={selected === item.id}

                      variant={selected === item.id ? "secondary" : "outline"}

                      className="h-auto w-full justify-start whitespace-normal text-left"

                      onClick={() => {
                        if (selected === item.id) return;

                        if (selected && dirtyIds.includes(selected)) setPendingSelection(item.id);
                        else selectDraft(item.id);
                      }}
                    >
                      <span>
                        {item.title} · {item.status}
                      </span>
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status">
                {search
                  ? "Nenhum resultado para a busca."
                  : "Nenhuma minuta disponível nesta lista."}
              </p>
            )}
          </section>

          <div className="min-w-0">
            {!selected && (
              <p role="status">Selecione uma minuta para consultar a versão e suas fontes.</p>
            )}

            {(query.data ?? [])
              .filter((item) => visited.includes(item.id))
              .map((draft) => (
                <div key={draft.id} hidden={selected !== draft.id}>
                  <article
                    hidden={selected !== draft.id}
                    className="min-w-0 space-y-5 rounded-md border p-4"
                  >
                    <h2 className="font-serif text-xl">{draft.title}</h2>

                    <p className="text-sm text-muted-foreground">
                      Versão {draft.version ?? "não informada"} · {draft.status}
                    </p>

                    <Pc16DraftEditor
                      key={`${draft.id}:${draft.version}`}

                      draft={draft}

                      canEdit={isAdmin || permissions.includes("draft.edit")}

                      online={online}

                      onSaved={invalidate}

                      onDirtyChange={(dirty) => markDirty(draft.id, dirty)}
                    />

                    <p className="text-sm text-muted-foreground">
                      O nível de força do pedido permanece oculto até a avaliação RQ-72b.
                    </p>

                    <Pc16Citations key={`citations:${draft.id}:${draft.version}`} draft={draft} />

                    <ScopedPc16Actions
                      key={`actions:${user?.id}:${profile?.company_id}:${draft.id}`}

                      draft={draft}
                      identity={identity ? JSON.stringify([user?.id, profile?.company_id]) : null}
                      active={selected === draft.id}

                      online={online}

                      canApprove={isAdmin || permissions.includes("draft.approve")}

                      canExport={isAdmin || permissions.includes("draft.export")}

                      onApprove={(input, key) => approve(draft, input, key)}

                      onExport={(input, key) => exportDraft(draft, input, key)}
                    />

                    {manifest?.draftId === draft.id && (
                      <p role="status">Manifesto confirmado pelo serviço · {manifest.id}</p>
                    )}
                  </article>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

// O identificador vem da minuta autenticada. A API resolve o tenant pela sessão.
// O contrato do backend ainda precisa comprovar que process.id é fornecido na lista
// autenticada. Ausência ou UUID inválido bloqueiam a consulta ao inventário.
const ProcessReferenceSchema = z.object({ id: z.string().uuid().optional() });

function ScopedPc16Actions({
  identity,
  active,
  ...props
}: ComponentProps<typeof Pc16Actions> & { identity: string | null; active: boolean }) {
  const process: { id?: string } | undefined = (() => {
    const parsed = ProcessReferenceSchema.safeParse(props.draft.process);
    return parsed.success ? parsed.data : undefined;
  })();
  const caseId = process?.id ?? null;
  const inventory = useQuery({
    queryKey: ["pc16-inventory", identity, caseId],
    enabled: !!identity && !!caseId && props.online && active,
    queryFn: ({ signal }) => {
      if (!identity || !caseId) throw new Error("Caso ou identidade indisponível.");
      return apiRequest(`/api/v1/casos/${caseId}/inventario`, {
        schema: InventarioSchema,
        signal,
      });
    },
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });
  // Sem contrato verificado de aceite com MFA, falhas e ilegíveis bloqueiam.
  const data = inventory.data;
  const complete =
    !!identity &&
    !!caseId &&
    props.online &&
    active &&
    inventory.isSuccess &&
    !inventory.isFetching &&
    !!data &&
    data.completude.arquivos_total > 0 &&
    data.completude.paginas_total > 0 &&
    data.completude.arquivos_contabilizados === data.completude.arquivos_total &&
    data.completude.paginas_contabilizadas === data.completude.paginas_total &&
    data.arquivos.every((arquivo) => arquivo.enumerado === 1) &&
    data.paginas.pronta === data.completude.paginas_total;
  return (
    <Pc16Actions
      {...props}
      identity={identity}
      inventoryComplete={complete}
      inventoryCounts={data?.completude}
    />
  );
}

function Pc16DraftEditor({
  draft,

  canEdit,

  online,

  onSaved,

  onDirtyChange,
}: {
  draft: DraftApiItem;

  canEdit: boolean;

  online: boolean;

  onSaved: () => Promise<unknown>;

  onDirtyChange: (dirty: boolean) => void;
}) {
  const update = useUpdateLegalDraft(draft.id);

  if (draft.version === undefined) return <p>Versão não informada pelo serviço.</p>;

  return (
    <DraftVersionEditor
      version={draft.version}

      content={draft.content}

      references={draft.citation_references ?? []}

      onDirtyChange={onDirtyChange}

      canEdit={canEdit && online && (draft.status === "rascunho" || draft.status === "devolvido")}

      onSave={async (content) => {
        await update.save(content);

        await onSaved();
      }}

      onAbandonPending={update.abandonPending}
    />
  );
}
