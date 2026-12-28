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

// Mensagens específicas sem reproduzir detalhes enviados pelo servidor.
export function processListMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    switch (error.kind) {
      case "forbidden":
        return "Você não tem permissão para consultar esta lista.";
      case "offline":
        return "Não foi possível conectar ao serviço. Verifique a rede e tente novamente.";
      case "not_found":
      case "unavailable":
        return "A API de processos ainda não está disponível neste ambiente.";
    }
  }
  return processQueryMessage(error, "os processos");
}

export function processDetailMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    switch (error.kind) {
      case "forbidden":
        return "Você não tem permissão para consultar este caso.";
      case "not_found":
        return "Este caso não foi encontrado na empresa da sessão autenticada.";
      case "offline":
        return "Não foi possível conectar ao serviço. Verifique sua rede e tente novamente.";
      case "server":
        return "Não foi possível carregar os dados deste caso.";
    }
  }
  return processQueryMessage(error, "os dados deste caso");
}
