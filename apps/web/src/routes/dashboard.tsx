import { createFileRoute, Link } from "@tanstack/react-router";
import { SofiaCommandCenter } from "@/modules/core/components/SofiaCommandCenter";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";

export const Route = createFileRoute("/dashboard")({
  component: EntryPage,
});

function EntryPage() {
  const online = useOnlineStatus();
  const { permissions, isAdmin, isAuthenticated } = useAuth();
  return (
    <div className="space-y-8">
      <SofiaCommandCenter />
      <section
        aria-labelledby="avisos-titulo"
        className="space-y-2 rounded-md border border-border p-5"
      >
        <h2 id="avisos-titulo" className="font-serif text-xl font-semibold">
          Avisos do ambiente
        </h2>
        <p role="status" className="text-sm text-muted-foreground">
          {online
            ? "Conexão do navegador disponível. Avisos do escritório ainda indisponíveis."
            : "Sem conexão com a rede. Operações online estão pausadas."}
        </p>
      </section>
      <section
        aria-labelledby="ajuda-titulo"
        className="space-y-3 rounded-md border border-border p-5"
      >
        <h2 id="ajuda-titulo" className="font-serif text-xl font-semibold">
          Ajuda para começar
        </h2>
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">
            Como consultar meus dados e acessos?
          </summary>
          <p className="mt-2 text-muted-foreground">
            Consulte os dados disponíveis da sessão no perfil. A administração de pessoas depende da
            permissão do escritório.
          </p>
          <Link to="/perfil" className="mt-2 inline-block text-primary underline">
            Abrir meu perfil
          </Link>
        </details>
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">
            Como acompanhar uma decisão assistida por IA?
          </summary>
          <p className="mt-2 text-muted-foreground">
            Consulte a central de IA para conhecer os recursos disponíveis. A revisão e a decisão
            cabem ao advogado.
          </p>
          {isAuthenticated && (isAdmin || permissions.includes("ai.view")) && (
            <Link to="/ia" className="mt-2 inline-block text-primary underline">
              Abrir central de IA
            </Link>
          )}
        </details>
      </section>
    </div>
  );
}
