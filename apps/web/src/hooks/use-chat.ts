import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type ChatMessageAttachments = Partial<
  Pick<
    Database["public"]["Tables"]["chat_messages"]["Insert"],
    "attachment_name" | "attachment_size" | "attachment_url" | "metadata"
  >
>;
type ChatRoomPayload = Database["public"]["Tables"]["chat_rooms"]["Insert"];

export function useChatRooms(type?: "internal" | "client") {
  return useQuery({
    queryKey: ["chat-rooms", type],
    queryFn: async () => {
      let query = supabase
        .from("chat_rooms")
        .select(
          `
          *,
          participants:chat_participants(user_id, last_read_at, user:users(full_name, email)),
          client:clients(name),
          process:processes(title, process_number),
          last_message:chat_messages(content, created_at)
        `,
        )
        .is("deleted_at", null);

      if (type) query = query.eq("type", type);

      const { data, error } = await query.order("updated_at", { ascending: false }).limit(50);
      if (error) throw error;

      // Limit to 1 last message manually if needed or handle in query
      return data;
    },
  });
}

export function useChatMessages(roomId: string) {
  return useQuery({
    queryKey: ["chat-messages", roomId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select(
          `
          *,
          user:users(full_name)
        `,
        )
        .eq("room_id", roomId)
        .order("created_at", { ascending: true })
        .limit(100);
      if (error) throw error;
      return data;
    },
    enabled: !!roomId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      roomId,
      content,
      type = "text",
      attachments,
    }: {
      roomId: string;
      content: string;
      type?: string;
      attachments?: ChatMessageAttachments;
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");

      const { data, error } = await supabase
        .from("chat_messages")
        .insert({
          room_id: roomId,
          user_id: user.id,
          content,
          message_type: type,
          ...(attachments || {}),
        })
        .select()
        .single();

      if (error) throw error;

      // Update room timestamp
      await supabase
        .from("chat_rooms")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", roomId);

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", variables.roomId] });
      queryClient.invalidateQueries({ queryKey: ["chat-rooms"] });
    },
  });
}

export function useCreateChatRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ChatRoomPayload) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user?.id || "")
        .single();

      if (!user || !profile) throw new Error("Não autenticado ou perfil não encontrado");

      const { data: room, error } = await supabase
        .from("chat_rooms")
        .insert({
          ...payload,
          company_id: profile.company_id,
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as participant
      await supabase.from("chat_participants").insert({
        room_id: room.id,
        user_id: user.id,
      });

      return room;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-rooms"] });
      toast.success("Conversa iniciada");
    },
  });
}
