import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const guard = readFileSync(
  resolve(process.cwd(), "src/modules/crm/components/PortalRouteGuard.tsx"),
  "utf8",
);

const portalRoutes = [
  "index.tsx",
  "processos.tsx",
  "contratos.tsx",
  "documentos.tsx",
  "financeiro.tsx",
  "notificacoes.tsx",
  "solicitacoes.tsx",
].map((fileName) =>
  readFileSync(resolve(process.cwd(), "src/routes/portal-cliente", fileName), "utf8"),
);

describe("FE-17-04 — estados de sessão do Portal", () => {
  it("centraliza a distinção entre sessão carregando, ausente e contrato indisponível", () => {
    expect(guard).toContain("const { loading, isAuthenticated } = useAuth()");
    expect(guard).toContain("Validando sua sessão");
    expect(guard).toContain("Sessão necessária");
    expect(guard).toContain('to="/auth/login"');
    expect(guard).toContain("if (loading)");
    expect(guard).toContain("if (!isAuthenticated)");
  });

  it("mantém as sete rotas Portal sem consulta legada ou sucesso fictício", () => {
    const source = portalRoutes.join("\n");
    expect(source).not.toMatch(/supabase\s*\./);
    expect(source).not.toMatch(/toast\.success|sucesso|operação concluída/i);
    expect(source.match(/<PortalRouteGuard>/g)).toHaveLength(7);
    expect(source).toContain("<PortalContractState />");
  });
});
