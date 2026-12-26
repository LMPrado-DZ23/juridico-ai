import { Bot, LockKeyhole } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProcessAgentWidgetProps {
  processId: string;
}

/**
 * A análise processual só pode aparecer quando existir um contrato FastAPI
 * tenant-scoped que devolva fontes, confiança, versão do modelo e trilha de
 * auditoria. Até lá, a superfície permanece explícita e sem consultas legadas
 * ou números de confiança inventados.
 */
export function ProcessAgentWidget({ processId }: ProcessAgentWidgetProps) {
  void processId;

  return (
    <Card className="border-dashed border-primary/30 bg-primary/[0.03] shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="h-5 w-5 text-primary" aria-hidden="true" />
          Sofia IA no caso
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3 text-sm text-muted-foreground" role="status">
          <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p>
            A análise processual ficará disponível após a homologação do contrato FastAPI
            tenant-scoped, com fontes verificáveis, confiança retornada pelo servidor e auditoria da
            execução. Nenhuma análise foi executada neste ambiente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
