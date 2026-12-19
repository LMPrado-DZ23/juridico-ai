import { Lock, PenTool } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SignatureManagerProps {
  contractId?: string;
  documentId?: string;
}

export function SignatureManager(_props: SignatureManagerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PenTool className="h-5 w-5" aria-hidden="true" />
          Assinaturas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Solicitação de assinatura indisponível</AlertTitle>
          <AlertDescription>
            Este documento não pode iniciar ou consultar uma assinatura até existir contrato backend
            autorizado para versão, hash, MFA, idempotência e auditoria. Nenhum campo, provedor,
            e-mail, URL ou status fictício é exibido.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
