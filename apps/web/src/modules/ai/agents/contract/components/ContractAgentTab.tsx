import { Bot, Lock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ContractAgentTabProps {
  contractId: string;
}

export function ContractAgentTab({ contractId: _contractId }: ContractAgentTabProps) {
  return (
    <Card role="status" aria-live="polite">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" aria-hidden="true" />
          Análise Sofia indisponível
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Contrato de IA não disponível</AlertTitle>
          <AlertDescription>
            Nenhuma análise, score de risco, ação de agente ou auditoria é executada. A
            funcionalidade aguarda API/MCP oficial com saída validada, escopo tenant-scoped e trilha
            de auditoria.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
