import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function usePortalData() {
  return useQuery({
    queryKey: ['portal-summary'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");

      // Fetch specific client linked to this user email
      const { data: client } = await supabase
        .from('clients')
        .select('id, name')
        .eq('email', user.email!)
        .maybeSingle();

      if (!client) return null;

      const [processes, contracts, notifications, requests] = await Promise.all([
        supabase.from('processes').select('id', { count: 'exact', head: true }).eq('client_id', client.id),
        supabase.from('contracts').select('id', { count: 'exact', head: true }).eq('client_id', client.id),
        supabase.from('client_notifications').select('id', { count: 'exact', head: true }).eq('client_id', client.id).eq('is_read', false),
        supabase.from('client_requests').select('id', { count: 'exact', head: true }).eq('client_id', client.id).eq('status', 'open'),
      ]);

      return {
        client,
        counts: {
          processes: processes.count || 0,
          contracts: contracts.count || 0,
          notifications: notifications.count || 0,
          requests: requests.count || 0,
        }
      };
    },
  });
}

export function usePortalProcesses() {
  return useQuery({
    queryKey: ['portal-processes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('processes')
        .select('*')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function usePortalContracts() {
  return useQuery({
    queryKey: ['portal-contracts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function usePortalRequests() {
  return useQuery({
    queryKey: ['portal-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('client_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreatePortalRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from('users').select('company_id').eq('id', user?.id || '').single();
      const { data: client } = await supabase.from('clients').select('id').eq('email', user?.email || '').single();
      
      const { data, error } = await supabase.from('client_requests').insert({
        ...payload,
        company_id: profile?.company_id,
        client_id: client?.id,
        user_id: user?.id,
      }).select().single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-requests'] });
      toast.success("Solicitação enviada com sucesso");
    }
  });
}
