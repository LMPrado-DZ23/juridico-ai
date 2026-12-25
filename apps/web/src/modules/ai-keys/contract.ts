import { z } from "zod";

// Contrato proposto para homologação. A identidade e a empresa são resolvidas no servidor.
export const aiKeyOperationSchema = z.enum(["cadastrar", "substituir", "testar", "revogar"]);
export type AiKeyOperation = z.infer<typeof aiKeyOperationSchema>;

export const aiKeyResponseSchema = z
  .object({
    status: z.enum(["ausente", "configurada", "revogada"]),
    ultimos4: z
      .string()
      .regex(/^[A-Za-z0-9_-]{4}$/)
      .nullable(),
  })
  .strict()
  .refine(
    (value) => (value.status === "configurada" ? value.ultimos4 !== null : value.ultimos4 === null),
    { message: "Os últimos quatro caracteres só existem para chave configurada." },
  );
export type AiKeyResponse = z.infer<typeof aiKeyResponseSchema>;

// O servidor deve emitir e validar uma prova nova, de uso único, vinculada à operação e à sessão.
// O consentimento deve corresponder à conta de API escolhida, separada do login do sistema.
const authorizationSchema = z
  .object({
    mfa_prova: z.string().refine((value) => value.trim().length > 0),
    consentimento_conta_api: z.literal(true),
    conta_api: z.string().refine((value) => value.trim().length > 0),
  })
  .strict();

export const aiKeyRequestSchema = z.discriminatedUnion("operacao", [
  authorizationSchema.extend({ operacao: z.literal("cadastrar"), chave: z.string().min(5) }),
  authorizationSchema.extend({ operacao: z.literal("substituir"), chave: z.string().min(5) }),
  authorizationSchema.extend({ operacao: z.literal("testar") }),
  authorizationSchema.extend({ operacao: z.literal("revogar") }),
]);
export type AiKeyRequest = z.infer<typeof aiKeyRequestSchema>;

// Nenhum transporte ou armazenamento está habilitado nesta fatia.
export const AI_KEY_BACKEND_HOMOLOGADO = false;
export function podeExibirAdminChaveIa(sessao: {
  isAuthenticated: boolean;
  loading: boolean;
  hasProfileError: boolean;
  roleName?: string | null;
}) {
  return (
    sessao.isAuthenticated &&
    !sessao.loading &&
    !sessao.hasProfileError &&
    sessao.roleName === "admin_empresa"
  );
}

const perfilPapelSchema = z.object({ role: z.object({ name: z.string() }) });
export function extrairPapelEmpresa(perfil: unknown): string | undefined {
  const result = perfilPapelSchema.safeParse(perfil);
  return result.success ? result.data.role.name : undefined;
}
