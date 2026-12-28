import type {
  AiProviderKeyListSchema,
  AiProviderKeyMutationSchema,
  AiProviderKeyResponseSchema,
  aiProviderKeyOperations,
} from "@dz23/contracts";
import { KeyRound, Lock } from "lucide-react";
import { useAuth } from "../../../hooks/use-auth";
import { Alert, AlertDescription, AlertTitle } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";

// Referências ao contrato proposto. A disponibilidade dos schemas não confirma
// que o servidor implemente autorização, cofre ou verificação de MFA.
export type AiProviderKeysContract = {
  list: typeof AiProviderKeyListSchema;
  mutation: typeof AiProviderKeyMutationSchema;
  response: typeof AiProviderKeyResponseSchema;
  operations: typeof aiProviderKeyOperations;
};

export function AiProviderKeysPanel() {
  const { profile, loading, isAuthenticated, hasProfileError } = useAuth();

  if (loading || hasProfileError || !isAuthenticated || !profile) return null;

  if (profile.role?.name !== "admin_empresa") {
    return (
      <Alert>
        <Lock className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Acesso restrito</AlertTitle>
        <AlertDescription>
          Somente o administrador da empresa pode gerenciar chaves próprias de IA.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="rounded-md shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4" aria-hidden="true" /> Chaves próprias de IA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <Alert role="status" aria-live="polite">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Gerenciamento indisponível</AlertTitle>
          <AlertDescription>
            O servidor ainda não disponibiliza o gerenciamento seguro de chaves e a confirmação
            de MFA novo para cada alteração. Nenhuma chave pode ser enviada por esta tela.
          </AlertDescription>
        </Alert>
        <p className="text-muted-foreground">
          Ao habilitar uma chave própria, a empresa autoriza o uso do provedor escolhido para
          inferência conforme sua política de dados. Revise as condições de tratamento e os custos
          diretamente com o provedor antes de consentir.
        </p>
        <p className="text-muted-foreground">
          Antes da ativação, o administrador deverá declarar que a conta usa o tipo aprovado e está
          configurada conforme os requisitos de treinamento, retenção e transferência internacional.
          O aceite deve ser registrado no servidor. Não haverá troca automática de provedor ou modelo
          sem autorização da empresa.
        </p>
        <p className="text-muted-foreground">
          Cadastro, substituição e exclusão exigem MFA novo, sem janela de reaproveitamento. A chave
          deve ser armazenada no servidor e nunca reapresentada após o envio, exceto pelos quatro
          últimos caracteres. A exclusão local não revoga a chave no provedor. Chamadas já recebidas
          pelo provedor podem continuar em processamento e gerar cobrança. O sistema deve interromper
          a espera e descartar a resposta. Revogue a chave também no painel do provedor.
        </p>
        <div className="flex flex-wrap gap-2" aria-label="Ações de gerenciamento de chaves">
          <Button disabled>Cadastrar chave</Button>
          <Button variant="outline" disabled>Substituir chave</Button>
          <Button variant="outline" disabled>Excluir chave</Button>
        </div>
      </CardContent>
    </Card>
  );
}
