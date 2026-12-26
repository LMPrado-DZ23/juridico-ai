// Limita leituras do SDK. Operações de escrita nunca são repetidas automaticamente.
export async function withSessionTimeout<T>(
  operation: Promise<T>,
  milliseconds = 8000,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Tempo limite excedido.")), milliseconds);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
