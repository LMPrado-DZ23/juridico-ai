import { z } from "zod";

// Contratos propostos para a API. A identidade e a empresa são determinadas no servidor.
const nonBlankString = z.string().min(1).refine((value) => value.trim().length > 0);

export const PilotProfileSchema = z.object({
  id: nonBlankString,
  company_id: nonBlankString,
  role_id: nonBlankString,
  role: z.object({ name: nonBlankString }),
  permissions: z.array(nonBlankString),
  full_name: z.string().optional(),
  email: z.string().optional(),
  avatar_url: z.string().nullable().optional(),
});
export type PilotProfile = z.infer<typeof PilotProfileSchema>;
export const PILOT_PROFILE_PATH = "/api/v1/usuarios/me";
export const PilotFlagsSchema = z.record(nonBlankString, z.boolean());
export type PilotFlags = z.infer<typeof PilotFlagsSchema>;
export const PILOT_FLAGS_PATH = "/api/v1/feature-flags";
