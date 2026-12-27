import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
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
      forbidden: {
        kind: "delegated",
        source: "src/modules/legal-process/pages/process-presentation.ts",
        pattern: /case "forbidden":[\s\S]*?permissão/i,
      },
      offline: {
        kind: "delegated",
        source: "src/modules/legal-process/pages/process-presentation.ts",
        pattern: /case "offline":[\s\S]*?Sem conexão/i,
      },
      incomplete: {
        kind: "explicit",
        pattern:
          /Completude dos autos não é determinada|contadores separados|não declara.*completos/i,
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
      forbidden: {
        kind: "delegated",
        source: "src/modules/legal-process/pages/process-presentation.ts",
        pattern: /case "forbidden":[\s\S]*?permissão/i,
      },
      offline: {
        kind: "delegated",
        source: "src/modules/legal-process/pages/process-presentation.ts",
        pattern: /case "offline":[\s\S]*?Sem conexão/i,
      },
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
        kind: "explicit",
        pattern: /Estado da sala|Não iniciada/i,
      },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|sem provedor|indisponível/i },
      error: {
        kind: "explicit",
        pattern: /Indisponível|não homologado/i,
      },
      forbidden: {
        kind: "explicit",
        pattern: /Autorização|decisão exclusiva do servidor/i,
      },
      offline: { kind: "explicit", pattern: /offline|conexão/i },
      incomplete: {
        kind: "explicit",
        pattern: /Completude dos autos|Não verificada|bloqueada/i,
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
      offline: { kind: "explicit", pattern: /offline|conexão indisponível|conexão/i },
      incomplete: {
        kind: "explicit",
        pattern: /completude.*autos|contadores separados|permanece bloqueada/i,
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
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /offline|conexão indisponível|conexão/i,
      },
      incomplete: {
        kind: "delegated",
        source: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
        pattern: /completude.*autos|contadores separados|permanece bloqueada/i,
      },
    },
  },
  {
    id: "painel-administrativo",
    source: "src/modules/settings/pages/SettingsPage.tsx",
    states: {
      loading: { kind: "explicit", pattern: /loading|role="status"/ },
      empty: { kind: "explicit", pattern: /Nenhum|nenhum|indisponível|sem dados/i },
      error: { kind: "explicit", pattern: /role="alert"|erro|indisponível/i },
      forbidden: {
        kind: "explicit",
        pattern: /forbidden|sem permissão|PermissionGate|indisponível/i,
      },
      offline: {
        kind: "explicit",
        pattern: /Sem conexão|offline|alterações pausadas/i,
      },
      incomplete: {
        kind: "explicit",
        pattern:
          /completude dos autos não se aplica|não recebem arquivos nem páginas|não declaram os autos completos/i,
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
        kind: "explicit",
        pattern: /Sem conexão|offline|leitura remota pausada/i,
      },
      incomplete: { kind: "explicit", pattern: /incomplet|integridade|bloquead/i },
    },
  },
];

function source(relativePath: string): string {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  return readFileSync(resolve(root, relativePath), "utf8");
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
      if (evidence.kind === "delegated" && evidence.source.endsWith("process-presentation.ts")) {
        expect(content).toContain("processQueryMessage(");
      }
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

    expect(notProven).toEqual([]);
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
