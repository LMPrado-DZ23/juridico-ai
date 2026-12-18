import { describe, expect, it } from "vitest";
import {
  AuditTrailResponseSchema,
  IntegrityEvidenceSchema,
  SubjectRequestsResponseSchema,
} from "@/modules/audit/contracts/audit";

describe("contratos de auditoria", () => {
  it("aceita trilha com eventos assinados e ancorados", () => {
    const result = AuditTrailResponseSchema.safeParse({
      events: [
        {
          id: "evt-1",
          occurred_at: "2026-12-18T10:00:00.000Z",
          actor: "sintetico",
          action: "consulta",
          resource: "caso-sintetico",
          authorized_version: "v1",
          hash: "abc123",
          previous_hash: null,
          signed: true,
          anchored: true,
        },
      ],
      total: 1,
      page: 1,
    });

    expect(result.success).toBe(true);
  });

  it("rejeita integridade sem o estado append-only", () => {
    const result = IntegrityEvidenceSchema.safeParse({
      chain_status: "verificada",
      last_verified_at: null,
      signing: "ativa",
      worm_copy: "ativa",
      external_anchor: "pendente",
      last_anchor_at: null,
      audit_key_preserved: true,
    });

    expect(result.success).toBe(false);
  });

  it("rejeita solicitação de titular com tipo desconhecido", () => {
    const result = SubjectRequestsResponseSchema.safeParse({
      requests: [
        {
          id: "req-1",
          type: "exportacao",
          status: "aberta",
          protocol: null,
          created_at: "2026-12-18T10:00:00.000Z",
          updated_at: null,
          under_retention: false,
          legal_hold: false,
          retention_reason: null,
        },
      ],
    });

    expect(result.success).toBe(false);
  });
});
