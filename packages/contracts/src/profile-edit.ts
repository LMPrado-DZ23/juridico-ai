import { z } from "zod";

// Contrato proposto. A sessão determina usuário e empresa no servidor.
export const PROFILE_EDIT_PATH = "/api/v1/usuarios/me";
export const ProfileEditInputSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120),
  })
  .strict();
export const ProfileEditResponseSchema = z
  .object({
    id: z.string().min(1),
    company_id: z.string().min(1),
    full_name: z.string().trim().min(2).max(120),
  })
  .strict();
export type ProfileEditInput = z.infer<typeof ProfileEditInputSchema>;
export type ProfileEditResponse = z.infer<typeof ProfileEditResponseSchema>;
