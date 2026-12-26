import { z } from "zod";

const AuditEventSchema = z
  .object({
    id: z.string(),
    occurred_at: z.string().datetime(),
    actor: z.string(),
    action: z.string(),
    resource: z.string(),
    authorized_version: z.string().nullable(),
    hash: z.string().nullable(),
    previous_hash: z.string().nullable(),
    signed: z.boolean(),
    anchored: z.boolean(),
  })
  .passthrough();

export const AuditTrailResponseSchema = z
  .object({
    events: z.array(AuditEventSchema),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
  })
  .passthrough();
export const IntegrityEvidenceSchema = z
  .object({
    chain_status: z.string(),
    last_verified_at: z.string().datetime().nullable(),
    signing: z.string(),
    worm_copy: z.string(),
    external_anchor: z.string(),
    last_anchor_at: z.string().datetime().nullable(),
    audit_key_preserved: z.boolean(),
    append_only: z.boolean(),
  })
  .passthrough();
const SubjectRequestSchema = z
  .object({
    id: z.string(),
    type: z.enum(["acesso", "correcao", "eliminacao"]),
    status: z.string(),
    protocol: z.string().nullable(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime().nullable(),
    under_retention: z.boolean(),
    legal_hold: z.boolean(),
    retention_reason: z.string().nullable(),
  })
  .passthrough();
export const SubjectRequestsResponseSchema = z
  .object({ requests: z.array(SubjectRequestSchema) })
  .passthrough();
export const PrivacyRecordSchema = z
  .object({
    finalidade: z.string().nullable(),
    bases_legais: z.array(z.string()),
    bases_legais_status: z.string().nullable(),
    controlador: z.string().nullable(),
    operador: z.string().nullable(),
    suboperadores: z.array(z.string()),
    transferencia_internacional: z.string().nullable(),
    dpa: z.string().nullable(),
    ropa: z.string().nullable(),
    ripd: z.string().nullable(),
  })
  .passthrough();
const KeyStatusSchema = z
  .object({ id: z.string(), label: z.string(), scope: z.string(), status: z.string() })
  .passthrough();
export const KeyStatusesSchema = z.array(KeyStatusSchema);
const IsolationLayerSchema = z.object({ name: z.string(), status: z.string() }).passthrough();
export const IsolationStatusSchema = z
  .object({ layers: z.array(IsolationLayerSchema), tenant_source: z.string() })
  .passthrough();
export const AuditExportResponseSchema = z
  .object({
    status: z.string(),
    message: z.string().optional(),
    export_url: z.string().startsWith("/").optional(),
  })
  .passthrough();

export type AuditTrailResponse = z.infer<typeof AuditTrailResponseSchema>;
export type IntegrityEvidence = z.infer<typeof IntegrityEvidenceSchema>;
export type SubjectRequestsResponse = z.infer<typeof SubjectRequestsResponseSchema>;
export type PrivacyRecord = z.infer<typeof PrivacyRecordSchema>;
export type KeyStatus = z.infer<typeof KeyStatusSchema>;
export type IsolationStatus = z.infer<typeof IsolationStatusSchema>;
