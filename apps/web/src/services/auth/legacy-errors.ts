/** Somente respostas explícitas do provedor comprovam que a sessão foi recusada. */
export function isRejectedLegacySession(error: {
  name?: string;
  status?: number;
  code?: string;
}): boolean {
  if (error.name === "AuthSessionMissingError") return true;
  return (
    [400, 401, 403].includes(error.status ?? 0) &&
    ["bad_jwt", "user_not_found", "session_not_found"].includes(error.code ?? "")
  );
}
