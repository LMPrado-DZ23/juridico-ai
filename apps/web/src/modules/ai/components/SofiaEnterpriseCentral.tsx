import { Card, CardContent, CardTitle } from "../../../components/ui/card";

export function SofiaEnterpriseCentral() {
  return (
    <Card className="border-amber-200 bg-amber-50/50" role="status">
      <CardContent className="space-y-2 pt-6">
        <CardTitle className="text-base">Sofia Enterprise indisponível neste ambiente</CardTitle>
        <p className="text-sm text-muted-foreground">
          A central de agentes, contexto e análises só será exibida quando existir contrato FastAPI
          tenant-scoped, sessão autenticada, fontes verificáveis e autorização para cada ação. Não
          há métricas, contexto, recomendações ou ações simuladas pela interface.
        </p>
      </CardContent>
    </Card>
  );
}
