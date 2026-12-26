/** O protocolo de casos só é exercitado no FastAPI sintético local do E2E. */
export function isLocalAuthenticatedE2E(env: {
  DEV: boolean;
  VITE_E2E_AUTHENTICATED?: string;
  VITE_API_BASE_URL?: string;
}): boolean {
  return (
    env.DEV &&
    env.VITE_E2E_AUTHENTICATED === "1" &&
    env.VITE_API_BASE_URL === "http://127.0.0.1:8010"
  );
}
