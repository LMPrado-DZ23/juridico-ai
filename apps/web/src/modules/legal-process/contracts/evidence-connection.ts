import { z } from "zod";
import {
  MatrizPayloadSchema,
  PesquisaResponseSchema,
  ValidatorResultSchema,
} from "./evidence-matrix";

/** Transporte fornecido pelo consumidor após homologação. O escopo identifica a sessão autorizada. */
export type EvidenceConnection = {
  processId: string;
  scopeKey: string;
  load: (processId: string) => Promise<unknown>;
  validate?: (
    processId: string,
    input: {
      fonte: string;
      pagina: number | null;
      versao: string | null;
      trecho: string;
      natureza: string;
      data_referencia: string | null;
    },
  ) => Promise<unknown>;
  search?: (
    processId: string,
    filters: {
      q: string;
      tribunal: string;
      data: string;
      vigencia: string;
      fonte: string;
    },
  ) => Promise<unknown>;
};

export const parseEvidenceMatrix = (value: unknown) => MatrizPayloadSchema.parse(value);
export const parseEvidenceValidation = (value: unknown) => ValidatorResultSchema.parse(value);
export const parseEvidenceSearch = (value: unknown) => PesquisaResponseSchema.parse(value);
export type EvidenceMatrixData = z.infer<typeof MatrizPayloadSchema>;
