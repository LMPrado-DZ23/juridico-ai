import { createFileRoute } from '@tanstack/react-router';
import { PricingPage } from '@/modules/finance/pages/PricingPage';
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/configuracoes/planos/')({
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
  },
  component: PricingPage,
});
