import { createFileRoute } from "@tanstack/react-router";
import { MarketplacePage } from "@/modules/marketplace/pages/MarketplacePage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/marketplace/")({
  beforeLoad: async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
  },
  component: MarketplacePage,
});
