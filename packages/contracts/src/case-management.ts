import { z } from "zod";

const Uuid = z.uuid();
const DateTime = z.iso.datetime();

export const CaseRelationSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().nullable().optional(),
    full_name: z.string().nullable().optional(),
  })
  .strict();

export const CaseItemSchema = z
  .object({
    id: Uuid,
    title: z.string(),
    process_number: z.string().nullable().optional(),
    court: z.string().nullable().optional(),
    court_branch: z.string().nullable().optional(),
    status: z.string(),
    priority: z.string().nullable().optional(),
    created_at: DateTime,
    client_id: z.string().nullable().optional(),
    class_id: z.string().nullable().optional(),
    subject_id: z.string().nullable().optional(),
    responsible_user_id: z.string().nullable().optional(),
    value: z.number().int().nullable().optional(),
    client: CaseRelationSchema.nullable().optional(),
    responsible: CaseRelationSchema.nullable().optional(),
    class: CaseRelationSchema.nullable().optional(),
    subject: CaseRelationSchema.nullable().optional(),
  })
  .strict();

export const CaseDetailSchema = CaseItemSchema.extend({
  description: z.string().nullable().optional(),
  area: z.string().nullable().optional(),
  updated_at: DateTime.nullable().optional(),
}).strict();

export const CaseListSchema = z
  .object({
    items: z.array(CaseItemSchema),
    total: z.number().int().nonnegative(),
  })
  .strict();

export const CaseCreateSchema = z
  .object({
    title: z.string().min(1).max(240),
    process_number: z.string().max(80).nullable().optional(),
    court: z.string().max(120).nullable().optional(),
    court_branch: z.string().max(160).nullable().optional(),
    status: z.string().min(1).max(40).optional(),
    priority: z.string().max(40).nullable().optional(),
    client_id: z.string().max(120).nullable().optional(),
    class_id: z.string().max(120).nullable().optional(),
    subject_id: z.string().max(120).nullable().optional(),
    responsible_user_id: z.string().max(120).nullable().optional(),
    value: z.number().int().nonnegative().nullable().optional(),
    description: z.string().max(20_000).nullable().optional(),
    area: z.string().max(120).nullable().optional(),
  })
  .strict();

export const CaseUpdateSchema = CaseCreateSchema.partial().strict();

export const FileInventorySchema = z
  .object({
    nome: z.string(),
    aceito: z.number().int().nonnegative(),
    enumerado: z.number().int().nonnegative(),
    falhou: z.number().int().nonnegative(),
    ilegivel: z.number().int().nonnegative(),
  })
  .strict();

export const PageInventorySchema = z
  .object({
    pendente: z.number().int().nonnegative(),
    processando: z.number().int().nonnegative(),
    pronta: z.number().int().nonnegative(),
    falhou: z.number().int().nonnegative(),
    ilegivel: z.number().int().nonnegative(),
  })
  .strict();

export const InventoryResponseSchema = z
  .object({
    arquivos: z.array(FileInventorySchema),
    paginas: PageInventorySchema,
    completude: z
      .object({
        arquivos_contabilizados: z.number().int().nonnegative(),
        arquivos_total: z.number().int().nonnegative(),
        paginas_contabilizadas: z.number().int().nonnegative(),
        paginas_total: z.number().int().nonnegative(),
      })
      .strict(),
  })
  .strict();

const UploadProtocol = z.literal("dz23.multipart.v1");

export const UploadCreateRequestSchema = z
  .object({
    file_name: z.string().min(1).max(255),
    size_bytes: z.number().int().nonnegative(),
    total_parts: z.number().int().min(1).max(100_000),
  })
  .strict();

export const UploadSessionResponseSchema = z
  .object({
    id: Uuid,
    document_id: Uuid,
    case_id: Uuid,
    state: z.string(),
    file_name: z.string(),
    size_bytes: z.number().int().nonnegative(),
    total_parts: z.number().int().positive(),
    expires_at: DateTime,
    expiration: DateTime,
    storage_backend: z.enum(["local", "s3"]),
    part_size_bytes: z.number().int().positive(),
    protocolo: UploadProtocol,
    protocol: UploadProtocol,
    part_url_template: z.string(),
  })
  .strict();

export const UploadPartResponseSchema = z
  .object({
    upload_id: Uuid,
    part_number: z.number().int().positive(),
    size_bytes: z.number().int().nonnegative(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    already_present: z.boolean(),
  })
  .strict();

export const UploadPartStateResponseSchema = z
  .object({
    part_number: z.number().int().positive(),
    size_bytes: z.number().int().nonnegative(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    etag: z.string().min(1).max(255).nullable().optional(),
  })
  .strict();

export const UploadResumeResponseSchema = UploadSessionResponseSchema.extend({
  parts: z.array(UploadPartStateResponseSchema),
}).strict();

export const UploadPresignResponseSchema = z
  .object({
    upload_id: Uuid,
    part_number: z.number().int().positive(),
    method: z.string(),
    url: z.string().url(),
    headers: z.record(z.string(), z.string()),
    expires_at: DateTime,
  })
  .strict();

export const UploadPartRegisterRequestSchema = z
  .object({
    size_bytes: z.number().int().nonnegative(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    etag: z.string().min(1).max(255),
  })
  .strict();

export const UploadReconcileResponseSchema = z
  .object({
    expired_sessions: z.number().int().nonnegative(),
    cleanup_completed: z.number().int().nonnegative(),
    cleanup_failed: z.number().int().nonnegative(),
  })
  .strict();

export const UploadCompleteResponseSchema = z
  .object({
    upload_id: Uuid,
    document_id: Uuid,
    state: z.string(),
    server_sha256: z.string().regex(/^[0-9a-f]{64}$/).nullable(),
    size_bytes: z.number().int().nonnegative(),
  })
  .strict();

export type CaseRelation = z.infer<typeof CaseRelationSchema>;
export type CaseItem = z.infer<typeof CaseItemSchema>;
export type CaseDetail = z.infer<typeof CaseDetailSchema>;
export type CaseList = z.infer<typeof CaseListSchema>;
export type CaseCreate = z.infer<typeof CaseCreateSchema>;
export type CaseUpdate = z.infer<typeof CaseUpdateSchema>;
export type InventoryResponse = z.infer<typeof InventoryResponseSchema>;
export type UploadSessionResponse = z.infer<typeof UploadSessionResponseSchema>;
export type UploadCreateRequest = z.infer<typeof UploadCreateRequestSchema>;
export type UploadPartResponse = z.infer<typeof UploadPartResponseSchema>;
export type UploadPartStateResponse = z.infer<typeof UploadPartStateResponseSchema>;
export type UploadResumeResponse = z.infer<typeof UploadResumeResponseSchema>;
export type UploadPresignResponse = z.infer<typeof UploadPresignResponseSchema>;
export type UploadPartRegisterRequest = z.infer<typeof UploadPartRegisterRequestSchema>;
export type UploadReconcileResponse = z.infer<typeof UploadReconcileResponseSchema>;
export type UploadCompleteResponse = z.infer<typeof UploadCompleteResponseSchema>;
