import { z } from "zod";

export const CitationStateSchema = z.enum([
  "CONFIRMADA",
  "SUBSTITUÍVEL",
  "FORÇADA",
  "INEXISTENTE",
  "REVOGADA",
  "CONTRADITÓRIA",
  "INDISPONÍVEL",
  "NÃO CONFIRMADA",
]);
