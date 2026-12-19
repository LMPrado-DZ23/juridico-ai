import { supabase } from "@/integrations/supabase/client";

export async function createMasterUser(email: string, fullName: string, companyName: string) {
  const { data, error } = await supabase.functions.invoke("create-master-user", {
    body: { email, fullName, companyName },
  });
  if (error) throw error;
  return data;
}
