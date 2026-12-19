import { Card, CardContent, CardTitle } from "@/components/ui/card";

export function SofiaManagerDashboard() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Sofia / gestão revisável
        </p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Sofia Gestora</h1>
      </div>
      <Card className="rounded-md border-amber-200 bg-amber-50/50 shadow-none">
        <CardContent className="space-y-2 pt-6">
          <CardTitle className="text-base">Sofia Gestora indisponível neste ambiente</CardTitle>
          <p className="text-sm text-muted-foreground">
            A análise executiva só será exibida quando houver contrato autorizado, dados do tenant e
            execução de IA verificável no backend. Nenhum indicador, recomendação ou análise é
            simulado pela interface.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
