import { Brain } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * A superfície de chat permanece fail-closed até existir o contrato FastAPI
 * tenant-scoped. Não há fallback para Edge Functions ou Supabase direto.
 */
export default function SofiaPage() {
  return (
    <Card className="rounded-md border-border bg-card shadow-none">
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center gap-2 text-xl font-serif font-normal">
          <Brain className="h-5 w-5 text-primary" aria-hidden="true" />
          Sofia Chat
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-6" role="status">
        <p className="font-medium text-foreground">Sofia Chat indisponível neste ambiente</p>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          O chat será exibido quando o gateway FastAPI tenant-scoped, a pseudonimização, o controle
          de custo e a auditoria verificável forem homologados.
        </p>
        <p className="text-xs leading-5 text-muted-foreground">
          Nenhuma conversa, mensagem, memória ou chamada de modelo foi iniciada.
        </p>
      </CardContent>
    </Card>
  );
}
