import { z } from "zod";

/** Contratos compartilhados entre web e mobile; regras de autorização continuam server-side. */
export const StoredSessionSchema = z
  .object({ accessToken: z.string().min(1), expiresAt: z.string().datetime() })
  .strict();

export type StoredSession = z.infer<typeof StoredSessionSchema>;

export {
  ApprovalQueueItemSchema,
  ApprovalQueueSchema,
  CitationStateSchema,
  DraftCitationSchema,
  DraftVersionSchema,
  DraftWorkflowPreviewSchema,
  ExportStatusSchema,
  HumanDecisionResponseSchema,
  RequestOptionSchema,
} from "./document-workflow";
export type {
  ApprovalQueue,
  ApprovalQueueItem,
  CitationState,
  DraftCitation,
  DraftVersion,
  DraftWorkflowPreview,
  ExportStatus,
  HumanDecisionResponse,
  RequestOption,
} from "./document-workflow";

export {
  CaseCreateSchema,
  CaseDetailSchema,
  CaseItemSchema,
  CaseListSchema,
  CaseRelationSchema,
  CaseUpdateSchema,
  FileInventorySchema,
  InventoryResponseSchema,
  PageInventorySchema,
  UploadCompleteResponseSchema,
  UploadCreateRequestSchema,
  UploadPartResponseSchema,
  UploadPartRegisterRequestSchema,
  UploadPartStateResponseSchema,
  UploadPresignResponseSchema,
  UploadReconcileResponseSchema,
  UploadResumeResponseSchema,
  UploadSessionResponseSchema,
} from "./case-management";
export type {
  CaseCreate,
  CaseDetail,
  CaseItem,
  CaseList,
  CaseRelation,
  CaseUpdate,
  InventoryResponse,
  UploadCompleteResponse,
  UploadCreateRequest,
  UploadPartResponse,
  UploadPartRegisterRequest,
  UploadPartStateResponse,
  UploadPresignResponse,
  UploadReconcileResponse,
  UploadResumeResponse,
  UploadSessionResponse,
} from "./case-management";
