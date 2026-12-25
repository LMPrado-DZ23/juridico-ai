import { Bot, Lock } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SofiaInterviewProps {
  blueprintId: string;
}

export const SofiaInterview = ({ blueprintId: _blueprintId }: SofiaInterviewProps) => (
  <PermissionGate
    permission="ai.view"
    loadingFallback={
      <div className="py-8" role="status" aria-live="polite">
        Validando permissão para Sofia Contratual…
      </div>
    }
    fallback={
      <div className="py-8" role="alert">
        Você não possui permissão para acessar Sofia Contratual.
      </div>
    }
  >
    <div className="space-y-6">
      <Alert role="status" aria-live="polite">
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Sofia Contratual indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          Entrevista, análise, seleção de cláusulas e geração de minuta aguardam contrato
          FastAPI/MCP tenant-scoped. Nenhuma mensagem, blueprint, risco, dado coletado ou minuta é
          processado pelo navegador.
        </AlertDescription>
      </Alert>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" aria-hidden="true" />
            IA Contratual protegida
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          A integração será habilitada somente com autorização por operação, resposta estruturada,
          limites de custo, proteção contra prompt injection, redaction e auditoria verificável.
        </CardContent>
      </Card>
    </div>
  </PermissionGate>
);
