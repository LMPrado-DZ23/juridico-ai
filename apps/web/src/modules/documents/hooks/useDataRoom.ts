import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useDataRooms() {
  return useQuery({
    queryKey: ["data-rooms"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("data_rooms")
        .select(`
          *,
          folders:data_room_folders(
            *,
            files:data_room_files(*)
          )
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useDataRoomDetails(id: string) {
  return useQuery({
    queryKey: ["data-room", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("data_rooms")
        .select(`
          *,
          folders:data_room_folders(
            *,
            files:data_room_files(*)
          )
        `)
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useLogAccess() {
  return useMutation({
    mutationFn: async ({ fileId, action, shareId }: { fileId: string, action: 'view' | 'download', shareId?: string }) => {
      const { error } = await supabase
        .from("data_room_access_logs")
        .insert([{
          file_id: fileId,
          action,
          share_id: shareId,
          user_id: (await supabase.auth.getUser()).data.user?.id
        }]);
      if (error) throw error;
    },
  });
}

export function useCreateShare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { fileId?: string, folderId?: string, expiresAt?: string, password?: string }) => {
      const { error } = await supabase
        .from("data_room_shares")
        .insert([{
          file_id: payload.fileId,
          folder_id: payload.folderId,
          expires_at: payload.expiresAt,
          password_hash: payload.password // In real app, hash this
        }]);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Link de compartilhamento gerado!");
      queryClient.invalidateQueries({ queryKey: ["data-room-shares"] });
    },
  });
}
