import { z } from "zod";

// Somente caminhos internos podem ser usados em referências navegáveis.
export const DraftReferencePathSchema = z.string().refine((path) => {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\"))
    return false;
  if ([...path].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127))
    return false;
  if (/%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(path)) return false;
  try {
    return (
      new URL(path, "https://dz23.invalid").origin === "https://dz23.invalid"
    );
  } catch {
    return false;
  }
}, "Referência deve apontar para um caminho interno");
