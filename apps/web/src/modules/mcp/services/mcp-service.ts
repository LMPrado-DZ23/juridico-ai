import { apiRequest } from "@/services/api-client";
import {
  McpOperationFormRequestSchema,
  McpOperationResponseSchema,
  type McpOperationFormRequest,
  type McpOperationResponse,
} from "../contracts/mcp";

const EXECUTE_ENDPOINT = "/api/v1/mcp/executar";

export function newMcpIdempotencyKey(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const random = Math.random().toString(16).slice(2).padEnd(12, "0").slice(0, 12);
  const timestamp = Date.now().toString(16).padStart(8, "0").slice(-8);
  return `${timestamp}-4000-8000-${random.slice(0, 4)}-${random}`;
}

export async function executeMcpOperation(
  request: McpOperationFormRequest,
): Promise<McpOperationResponse> {
  const parsed = McpOperationFormRequestSchema.parse(request);
  const input =
    parsed.input.kind === "consulta"
      ? { case_id: parsed.input.case_id }
      : { case_id: parsed.input.case_id, patch: parsed.input.patch };

  return apiRequest(EXECUTE_ENDPOINT, {
    method: "POST",
    body: {
      tool: parsed.tool,
      input,
      idempotencyKey: parsed.idempotencyKey,
    },
    schema: McpOperationResponseSchema,
  });
}
