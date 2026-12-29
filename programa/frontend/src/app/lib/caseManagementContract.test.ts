import { describe, expect, it } from "vitest";
import {
    CaseCreateSchema,
    CaseDetailSchema,
    InventoryResponseSchema,
    UploadCreateRequestSchema,
    UploadPartResponseSchema,
    UploadResumeResponseSchema,
} from "@dz23/contracts";

const CASE_ID = "11111111-1111-4111-8111-111111111111";
const NOW = "2026-12-29T12:00:00Z";

describe("AP-14 case management contracts", () => {
    it("accepts the API case, inventory and upload shapes", () => {
        expect(
            CaseDetailSchema.parse({
                id: CASE_ID,
                title: "Caso sintético",
                status: "active",
                created_at: NOW,
                class: null,
                subject: null,
                description: null,
                area: "cível",
                updated_at: NOW,
            }).title,
        ).toBe("Caso sintético");
        expect(
            InventoryResponseSchema.parse({
                arquivos: [],
                paginas: {
                    pendente: 0,
                    processando: 0,
                    pronta: 0,
                    falhou: 0,
                    ilegivel: 0,
                },
                completude: {
                    arquivos_contabilizados: 0,
                    arquivos_total: 0,
                    paginas_contabilizadas: 0,
                    paginas_total: 0,
                },
            }).completude.arquivos_total,
        ).toBe(0);
        expect(
            UploadPartResponseSchema.parse({
                upload_id: CASE_ID,
                part_number: 1,
                size_bytes: 4,
                sha256: "a".repeat(64),
                already_present: false,
            }).part_number,
        ).toBe(1);
        expect(
            UploadResumeResponseSchema.parse({
                id: CASE_ID,
                document_id: CASE_ID,
                case_id: CASE_ID,
                state: "open",
                file_name: "autos.pdf",
                size_bytes: 4,
                total_parts: 1,
                expires_at: NOW,
                expiration: NOW,
                storage_backend: "local",
                part_size_bytes: 4,
                protocolo: "dz23.multipart.v1",
                protocol: "dz23.multipart.v1",
                part_url_template: "/uploads/{part_number}",
                parts: [],
            }).state,
        ).toBe("open");
    });

    it("rejects a client-supplied tenant and malformed upload hash", () => {
        expect(
            CaseCreateSchema.safeParse({ title: "Caso", tenant_id: CASE_ID }).success,
        ).toBe(false);
        expect(
            UploadPartResponseSchema.safeParse({
                upload_id: CASE_ID,
                part_number: 1,
                size_bytes: 4,
                sha256: "not-a-sha",
                already_present: false,
            }).success,
        ).toBe(false);
        expect(
            UploadCreateRequestSchema.safeParse({
                file_name: "autos.pdf",
                size_bytes: 4,
                total_parts: 0,
            }).success,
        ).toBe(false);
    });
});
