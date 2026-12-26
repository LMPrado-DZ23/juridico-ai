import { AlertCircle, CloudOff, LockKeyhole, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ApiClientError } from "@/services/api-client";
import { PORTAL_CONTRACT_UNAVAILABLE_MESSAGE } from "../hooks/use-portal";

export function PortalSessionState({
  loading,
  isAuthenticated,
}: {
  loading: boolean;
  isAuthenticated: boolean;
}) {
  if (loading) {
    return (
      <div className="rounded-lg border bg-card p-6" role="status" aria-live="polite">
        <p className="font-medium">Validando sua sessão</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirmando sua identidade antes de consultar o Portal…
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Alert role="alert">
        <LockKeyhole className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Sessão necessária</AlertTitle>
        <AlertDescription>
          Entre novamente para consultar os dados vinculados à sua identidade.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

function errorCopy(error: unknown) {
  if (error instanceof ApiClientError) {
    if (error.kind === "forbidden") {
      return {
        title: "Portal sem permissão",
        description: "Sua identidade não possui um vínculo ativo para consultar este Portal.",
        icon: LockKeyhole,
      };
    }
    if (error.kind === "unauthorized") {
      return {
        title: "Sessão expirada",
        description: "Entre novamente para consultar os dados do Portal.",
        icon: LockKeyhole,
      };
    }
    if (error.kind === "offline") {
      return {
        title: "Sem conexão",
        description: "Não foi possível alcançar o Portal. Verifique sua conexão e tente novamente.",
        icon: CloudOff,
      };
    }
    if (error.kind === "invalid_response") {
      return {
        title: "Resposta incompleta",
        description: "A API devolveu dados fora do contrato. Nada foi exibido como dado confiável.",
        icon: AlertCircle,
      };
    }
    if (error.kind === "not_found") {
      return {
        title: "Portal não encontrado",
        description: "O recurso solicitado não está disponível para esta identidade.",
        icon: AlertCircle,
      };
    }
    if (error.kind === "conflict") {
      return {
        title: "Conflito ao consultar o Portal",
        description: "O estado do Portal mudou. Atualize a consulta e tente novamente.",
        icon: AlertCircle,
      };
    }
    if (error.kind === "validation") {
      return {
        title: "Consulta inválida",
        description: "A API rejeitou os parâmetros da consulta. Nenhum dado foi exibido.",
        icon: AlertCircle,
      };
    }
    if (error.kind === "rate_limited") {
      return {
        title: "Limite temporário atingido",
        description: "Aguarde alguns instantes antes de tentar novamente.",
        icon: AlertCircle,
      };
    }
    if (error.kind === "unavailable" || error.kind === "server") {
      return {
        title: "Portal indisponível",
        description: error.message || PORTAL_CONTRACT_UNAVAILABLE_MESSAGE,
        icon: AlertCircle,
      };
    }
  }

  return {
    title: "Não foi possível carregar o Portal",
    description: "Tente novamente. Se o problema continuar, contate o escritório.",
    icon: AlertCircle,
  };
}

export function PortalQueryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const copy = errorCopy(error);
  const Icon = copy.icon;
  return (
    <Alert role="alert">
      <Icon className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>{copy.title}</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center gap-3">
        <span>{copy.description}</span>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function PortalContractState() {
  return (
    <Alert role="status" aria-live="polite">
      <AlertCircle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>Portal temporariamente indisponível</AlertTitle>
      <AlertDescription>{PORTAL_CONTRACT_UNAVAILABLE_MESSAGE}</AlertDescription>
    </Alert>
  );
}
