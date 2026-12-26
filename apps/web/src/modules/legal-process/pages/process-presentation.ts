import { ApiClientError } from "@/services/api-client";

export function processQueryMessage(error: unknown, resource: string): string {
  if (error instanceof ApiClientError) {
    switch (error.kind) {
      case "unavailable":
        return "Contrato da API indisponível para esta consulta.";
      case "unauthorized":
        return "Sua sessão expirou ou mudou. Entre novamente.";
      case "forbidden":
        return "Você não tem permissão para consultar estes dados.";
      case "not_found":
        return "O recurso solicitado não foi encontrado.";
      case "offline":
        return "Sem conexão com o serviço. Verifique a rede.";
      case "timeout":
        return "O serviço demorou a responder. Tente novamente.";
    }
  }
  return `Não foi possível carregar ${resource.toLowerCase()}. Tente novamente.`;
}

// Uma falha de transporte após envio não comprova rejeição da alteração.
export function isUncertainProcessMutation(error: unknown): boolean {
  return !(
    error instanceof ApiClientError &&
    ["unauthorized", "forbidden", "unavailable", "validation", "not_found", "conflict"].includes(
      error.kind,
    )
  );
}
