import { useQueryClient } from "@tanstack/react-query";
import type { PilotProfile } from "@dz23/contracts";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { ProfileEditor } from "./ProfileEditor";
import { updateOwnProfile, type ProfileIdentity } from "./service";
import { PROFILE_EDIT_BACKEND_HOMOLOGADO } from "./config";

export function ConnectedProfileEditor({
  identity,
  fullName,
  email,
}: {
  identity: ProfileIdentity;
  fullName?: string | null;
  email?: string | null;
}) {
  const queryClient = useQueryClient();
  const online = useOnlineStatus();
  const port =
    PROFILE_EDIT_BACKEND_HOMOLOGADO && online
      ? {
          update: async ({ fullName: value }: { fullName: string }, signal: AbortSignal) => {
            const fullName = await updateOwnProfile(identity, { full_name: value }, signal);
            if (!signal.aborted) {
              queryClient.setQueryData<PilotProfile | null>(
                ["profile", identity.userId],
                (current) =>
                  current?.id === identity.userId && current.company_id === identity.companyId
                    ? { ...current, full_name: fullName }
                    : current,
              );
            }
            return { fullName };
          },
        }
      : undefined;
  return (
    <>
      {!online && <p role="status">Sem conexão. A edição estará disponível após reconectar.</p>}
      <ProfileEditor fullName={fullName} email={email} port={port} />
    </>
  );
}
