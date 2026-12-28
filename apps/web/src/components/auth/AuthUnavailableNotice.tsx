import { authServiceAvailable, authServiceUnavailableMessage } from "@/lib/auth-availability";

export function AuthUnavailableNotice() {
  if (authServiceAvailable) return null;

  return (
    <p
      role="status"
      className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm leading-6 text-amber-950"
    >
      {authServiceUnavailableMessage}
    </p>
  );
}
