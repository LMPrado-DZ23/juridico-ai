import { z } from "zod";

// Contrato proposto para RQ-48. A identidade autenticada determina a empresa.
// O servidor valida a lista G3, a conta e um novo evento MFA a cada mutação.
const ProviderIdSchema = z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const KeyIdSchema = z.string().min(1);

export const AiProviderKeySchema = z.object({
  id: KeyIdSchema,
  provider: ProviderIdSchema,
  last4: z.string().length(4),
  lgpdAccountConsent: z.literal(true),
  updatedAt: z.string().datetime(),
}).strict();
export type AiProviderKey = z.infer<typeof AiProviderKeySchema>;

export const AiProviderKeyListSchema = z.object({
  items: z.array(AiProviderKeySchema),
  // Lista fornecida pelo servidor após verificação dos termos e tipo de conta G3.
  allowedProviders: z.array(z.object({
    id: ProviderIdSchema,
    label: z.string().min(1),
    requiredAccountType: z.string().min(1),
  }).strict()),
}).strict();
export type AiProviderKeyList = z.infer<typeof AiProviderKeyListSchema>;

const CredentialInputSchema = z.object({
  provider: ProviderIdSchema,
  key: z.string().min(5),
  // Declaração do administrador sobre o tipo e a configuração da conta contratada.
  lgpdAccountConsent: z.literal(true),
}).strict();

export const AiProviderKeyMutationSchema = z.discriminatedUnion("action", [
  CredentialInputSchema.extend({ action: z.literal("create") }),
  CredentialInputSchema.extend({ action: z.literal("replace"), id: KeyIdSchema }),
  z.object({ action: z.literal("delete"), id: KeyIdSchema }).strict(),
]);
export type AiProviderKeyMutation = z.infer<typeof AiProviderKeyMutationSchema>;

// Nenhuma resposta contém a credencial. Exclusão retorna somente o identificador.
export const AiProviderKeyResponseSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("saved"), item: AiProviderKeySchema }).strict(),
  z.object({ status: z.literal("deleted"), id: KeyIdSchema }).strict(),
]);
export type AiProviderKeyResponse = z.infer<typeof AiProviderKeyResponseSchema>;

// Mensagens locais derivadas de códigos conhecidos. Nunca encaminhar erros brutos do provedor.
export const AiProviderKeyErrorSchema = z.object({
  code: z.enum([
    "FORBIDDEN", "MFA_REQUIRED", "PROVIDER_NOT_ALLOWED", "CONSENT_REQUIRED",
    "INVALID_CREDENTIAL_OR_BALANCE", "PROVIDER_UNAVAILABLE", "NOT_FOUND", "CONFLICT",
  ]),
}).strict();
export type AiProviderKeyError = z.infer<typeof AiProviderKeyErrorSchema>;

type AiProviderKeyOperation = {
  id: string;
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  permission: "admin_empresa";
  idempotency: "none" | "required";
  stepUp: "none" | "fresh_mfa";
  verifiedAgainstApi: false;
};

// Cada mutação exige MFA novo, vinculado à operação no servidor, sem janela reutilizável.
// O servidor deve revalidar a chave vigente antes de cada chamada e descartar respostas tardias.
// Não há operação para ativar IA DZ23 ou escolher destino/modelo de embeddings.
export const aiProviderKeyOperations = {
  list: {
    id: "ai-provider-keys.list", method: "GET", path: "/api/v1/ai-provider-keys",
    permission: "admin_empresa", idempotency: "none", stepUp: "none", verifiedAgainstApi: false,
  },
  create: {
    id: "ai-provider-keys.create", method: "POST", path: "/api/v1/ai-provider-keys",
    permission: "admin_empresa", idempotency: "required", stepUp: "fresh_mfa", verifiedAgainstApi: false,
  },
  replace: {
    id: "ai-provider-keys.replace", method: "PUT", path: "/api/v1/ai-provider-keys/{id}",
    permission: "admin_empresa", idempotency: "required", stepUp: "fresh_mfa", verifiedAgainstApi: false,
  },
  delete: {
    id: "ai-provider-keys.delete", method: "DELETE", path: "/api/v1/ai-provider-keys/{id}",
    permission: "admin_empresa", idempotency: "required", stepUp: "fresh_mfa", verifiedAgainstApi: false,
  },
} as const satisfies Record<"list" | "create" | "replace" | "delete", AiProviderKeyOperation>;
