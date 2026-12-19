import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type StateKey = "loading" | "empty" | "error" | "forbidden" | "offline" | "incomplete";

type StateEvidence =
  | { kind: "explicit"; pattern: RegExp }
  | { kind: "delegated"; source: string; pattern: RegExp }
  | { kind: "not_proven"; reason: string };

type ScreenAcceptance = {
  id: string;
  source: string;
  states: Record<StateKey, StateEvidence>;
};

const screens: ScreenAcceptance[] = [
  {
    id: "lista-de-casos",
    source: "src/modules/legal-process/pages/ProcessesListPage.tsx",
    states: {
      loading: { kind: "explicit", pattern: /isLoading|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|vazio|sem processos/i },
      error: { kind: "explicit", pattern: /isError|role="alert"|erro/i },
      forbidden: { kind: "explicit", pattern: /forbidden|sem permissão|permissão/i },
      offline: { kind: "explicit", pattern: /offline|conexão/i },
      incomplete: {
        kind: "not_proven",
        reason: "A lista ainda não recebe o estado de completude dos autos pelo contrato da API.",
      },
    },
  },
  {
    id: "ficha-do-caso",
    source: "src/modules/legal-process/pages/ProcessDetailsPage.tsx",
    states: {
      loading: { kind: "explicit", pattern: /isLoading|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|vazio|indisponível/i },
      error: { kind: "explicit", pattern: /isError|role="alert"|erro/i },
      forbidden: { kind: "explicit", pattern: /forbidden|sem permissão|permissão/i },
      offline: { kind: "explicit", pattern: /offline|conexão/i },
      incomplete: { kind: "explicit", pattern: /incomplet|bloquead|autos/i },
    },
  },
  {
    id: "upload-e-inventario",
    source: "src/modules/legal-process/components/InventoryTab.tsx",
    states: {
      loading: { kind: "explicit", pattern: /isLoading|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|vazio/i },
      error: { kind: "explicit", pattern: /isError|role="alert"|erro/i },
      forbidden: { kind: "explicit", pattern: /forbidden|sem permissão|indisponível/i },
      offline: { kind: "explicit", pattern: /offline|conexão|indisponível/i },
      incomplete: { kind: "explicit", pattern: /incomplet|Completude não determinada|bloquead/i },
    },
  },
  {
    id: "matriz-de-provas",
    source: "src/modules/legal-process/components/EvidenceMatrixTab.tsx",
    states: {
      loading: { kind: "explicit", pattern: /isLoading|Carregando|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhuma|sem provas|vazio/i },
      error: { kind: "explicit", pattern: /isError|BlocoIndisponivel|erro/i },
      forbidden: { kind: "explicit", pattern: /forbidden|sem permissão|indisponível/i },
      offline: { kind: "explicit", pattern: /offline|conexão|indisponível/i },
      incomplete: { kind: "explicit", pattern: /incomplet|bloquead|citação/i },
    },
  },
  {
    id: "sala-de-debate",
    source: "src/modules/legal-process/components/DebateRoomTab.tsx",
    states: {
      loading: {
        kind: "not_proven",
        reason: "A sala permanece bloqueada antes de iniciar qualquer chamada do motor de debate.",
      },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|sem provedor|indisponível/i },
      error: {
        kind: "not_proven",
        reason: "A tela não dispara chamada até o contrato do motor ser homologado.",
      },
      forbidden: {
        kind: "not_proven",
        reason: "A tela não consulta autorização do motor antes de o contrato ser disponibilizado.",
      },
      offline: {
        kind: "not_proven",
        reason:
          "A tela não inicia rede e, portanto, ainda não diferencia offline de indisponibilidade.",
      },
      incomplete: {
        kind: "not_proven",
        reason: "A sala ainda não recebe resultado ou completude de uma sessão do motor.",
      },
    },
  },
  {
    id: "editor-de-minuta",
    source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
    states: {
      loading: { kind: "explicit", pattern: /loadingFallback|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhuma|nenhuma|indisponível/i },
      error: { kind: "explicit", pattern: /role="alert"|erro|indisponível/i },
      forbidden: {
        kind: "explicit",
        pattern: /forbidden|sem permissão|PermissionGate|indisponível/i,
      },
      offline: {
        kind: "not_proven",
        reason: "A página fail-closed ainda não recebe um estado offline específico.",
      },
      incomplete: {
        kind: "not_proven",
        reason: "A página ainda não recebe completude de autos da API.",
      },
    },
  },
  {
    id: "fila-de-aprovacao",
    source: "src/routes/aprovacoes.tsx",
    states: {
      loading: {
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /loadingFallback|role="status"/,
      },
      empty: {
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /Nenhuma|nenhuma|indisponível/i,
      },
      error: {
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /role="alert"|erro|indisponível/i,
      },
      forbidden: {
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /forbidden|sem permissão|PermissionGate|indisponível/i,
      },
      offline: {
        kind: "not_proven",
        reason: "A página delegada ainda não recebe um estado offline específico.",
      },
      incomplete: {
        kind: "not_proven",
        reason: "A fila ainda não recebe completude de autos da API.",
      },
    },
  },
  {
    id: "painel-administrativo",
    source: "src/routes/configuracoes/index.tsx",
    states: {
      loading: { kind: "explicit", pattern: /loading|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|indisponível|sem dados/i },
      error: { kind: "explicit", pattern: /role="alert"|erro|indisponível/i },
      forbidden: {
        kind: "explicit",
        pattern: /forbidden|sem permissão|PermissionGate|indisponível/i,
      },
      offline: {
        kind: "not_proven",
        reason: "O painel ainda não diferencia offline de indisponibilidade administrativa.",
      },
      incomplete: {
        kind: "not_proven",
        reason:
          "O painel não recebe completude de autos; limite administrativo é estado diferente.",
      },
    },
  },
  {
    id: "auditoria",
    source: "src/modules/audit/pages/AuditPage.tsx",
    states: {
      loading: { kind: "explicit", pattern: /status: "loading"|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|vazio|indisponível/i },
      error: { kind: "explicit", pattern: /status: "unavailable"|role="alert"|erro/i },
      forbidden: { kind: "explicit", pattern: /forbidden|sem permissão|indisponível/i },
      offline: {
        kind: "not_proven",
        reason: "A trilha ainda não diferencia offline de indisponibilidade da API.",
      },
      incomplete: { kind: "explicit", pattern: /incomplet|integridade|bloquead/i },
    },
  },
];

function source(relativePath: string): string {
  return readFileSync(resolve(process.cwd(), relativePath), "utf8");
}

describe("FE-36 matriz executável de estados do piloto web", () => {
  it("enumera exatamente as nove telas do piloto sem duplicidade", () => {
    expect(screens).toHaveLength(9);
    expect(new Set(screens.map((screen) => screen.id)).size).toBe(screens.length);
  });

  it.each(screens)("$id declara evidência para os seis estados obrigatórios", (screen) => {
    const content = source(screen.source);

    for (const [state, evidence] of Object.entries(screen.states)) {
      if (evidence.kind === "not_proven") {
        expect(
          evidence.reason.length,
          `${screen.id}/${state} precisa registrar a lacuna`,
        ).toBeGreaterThan(10);
        continue;
      }
      const evidenceSource = evidence.kind === "delegated" ? source(evidence.source) : content;
      expect(evidenceSource, `${screen.id} não demonstra o estado ${state}`).toMatch(
        evidence.pattern,
      );
    }
  });

  it("não mascara estados ainda não provados", () => {
    const notProven = screens.flatMap((screen) =>
      Object.entries(screen.states)
        .filter(([, evidence]) => evidence.kind === "not_proven")
        .map(([state]) => `${screen.id}/${state}`),
    );

    expect(notProven.length).toBeGreaterThan(0);
  });

  it.each(screens)(
    "$id não usa simulação de produção ou autoridade de tenant no cliente",
    (screen) => {
      const content = source(screen.source);

      expect(content).not.toMatch(/setTimeout\s*\(/);
      expect(content).not.toMatch(/localStorage|sessionStorage/);
      expect(content).not.toMatch(/\b(company_id|tenant_id)\b\s*[:=]/);
    },
  );
});
