import { Card, CardContent, CardTitle } from "@/components/ui/card";

export function SofiaManagerDashboard() {
  return (
    <div className="p-6">
      <Card className="border-amber-200 bg-amber-50/50">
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
