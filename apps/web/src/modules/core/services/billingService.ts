import { supabase } from "@/integrations/supabase/client";

export const billingService = {
  async getSubscription(companyId: string) {
    const { data, error } = await supabase
      .from('core_subscriptions')
      .select(`
        *,
        plan:core_subscription_plans(*)
      `)
      .eq('company_id', companyId)
      .maybeSingle(); // Better than single() to avoid 406
    
    if (error) throw error;
    return data;
  },

  async createCheckout(companyId: string, planId: string, cycle: 'monthly' | 'yearly') {
    const { data, error } = await supabase.functions.invoke('stripe-checkout', {
      body: { companyId, planId, billingCycle: cycle }
    });
    
    if (error) throw error;
    return data;
  }
};