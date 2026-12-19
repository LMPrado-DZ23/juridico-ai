import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type MarketplaceItemType =
  | "contract_template"
  | "petition"
  | "checklist"
  | "workflow"
  | "playbook"
  | "legal_library"
  | "sofia_template";
export type MarketplaceVisibility = "private" | "company" | "marketplace";

export interface MarketplaceItem {
  id: string;
  owner_id: string;
  company_id?: string;
  category_id?: string;
  type: MarketplaceItemType;
  visibility: MarketplaceVisibility;
  title: string;
  description?: string;
  content: Json;
  price_estimated: number;
  tags?: string[];
  avg_rating: number;
  install_count: number;
  metadata?: Json;
  created_at: string;
}

export interface MarketplaceItemWithCategory extends MarketplaceItem {
  category?: { name: string; slug: string } | null;
  category_name?: string | null;
}

export const marketplaceService = {
  async listCategories() {
    const { data, error } = await supabase.from("marketplace_categories").select("*").order("name");
    if (error) throw error;
    return data;
  },

  async listItems(
    filters: { category_id?: string; type?: MarketplaceItemType; search?: string } = {},
  ): Promise<MarketplaceItemWithCategory[]> {
    let query = supabase
      .from("marketplace_items")
      .select(
        `
        *,
        category:marketplace_categories(name, slug)
      `,
      )
      .order("avg_rating", { ascending: false });

    if (filters.category_id) query = query.eq("category_id", filters.category_id);
    if (filters.type) query = query.eq("type", filters.type);
    if (filters.search) query = query.ilike("title", `%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as MarketplaceItemWithCategory[];
  },

  async toggleFavorite(itemId: string, userId: string, isFavorite: boolean) {
    if (isFavorite) {
      const { error } = await supabase
        .from("marketplace_favorites")
        .delete()
        .match({ item_id: itemId, user_id: userId });
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("marketplace_favorites")
        .insert({ item_id: itemId, user_id: userId });
      if (error) throw error;
    }
  },

  async getFavorites(userId: string) {
    const { data, error } = await supabase
      .from("marketplace_favorites")
      .select("item_id")
      .eq("user_id", userId);
    if (error) throw error;
    return data.map((f) => f.item_id);
  },

  async rateItem(itemId: string, userId: string, rating: number, comment?: string) {
    const { error } = await supabase
      .from("marketplace_ratings")
      .upsert({ item_id: itemId, user_id: userId, rating, comment });
    if (error) throw error;
  },
};
