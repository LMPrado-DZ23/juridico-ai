import { z } from "zod";

export const SessionContextSchema = z.object({
  subject: z.string().min(1),
  tenant_id: z.string().uuid(),
  role: z.string().min(1),
  scopes: z.array(z.string()),
});

export function verifySessionSubject(
  context: z.infer<typeof SessionContextSchema>,
  subject?: string,
) {
  if (!subject || context.subject !== subject) throw new Error("IDENTITY_MISMATCH");
  return context;
}

export function permissionsFromScopes(scopes: string[]) {
  return [
    ...scopes,
    ...(scopes.includes("casos:read") ? ["process.view"] : []),
    ...(scopes.includes("casos:write") ? ["process.create", "process.edit"] : []),
  ];
}
