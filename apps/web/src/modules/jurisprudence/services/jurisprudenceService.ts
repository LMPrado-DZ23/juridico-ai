import { supabase } from "@/integrations/supabase/client";
import {
  JurisprudenceDocument,
  JurisprudenceFilters,
  JurisprudenceFavorite,
  JurisprudenceHistory,
} from "../types";
import type { Json } from "@/integrations/supabase/types";

export const jurisprudenceService = {
  async search(filters: JurisprudenceFilters, userId: string, companyId: string) {
    let query = supabase.from("jurisprudence_documents").select("*");

    if (filters.query) {
      query = query.or(
        `summary.ilike.%${filters.query}%,content.ilike.%${filters.query}%,number.ilike.%${filters.query}%`,
      );
    }

    if (filters.tribunal) {
      query = query.eq("tribunal", filters.tribunal);
    }

    if (filters.class) {
      query = query.eq("class", filters.class);
    }

    if (filters.subject) {
      query = query.eq("subject", filters.subject);
    }

    if (filters.dateRange?.from) {
      query = query.gte("document_date", filters.dateRange.from.toISOString());
    }

    if (filters.dateRange?.to) {
      query = query.lte("document_date", filters.dateRange.to.toISOString());
    }

    const { data, error } = await query.order("document_date", { ascending: false });

    if (error) throw error;

    // Save search to history
    if (userId && companyId) {
      await this.saveSearchHistory({
        user_id: userId,
        company_id: companyId,
        query: filters.query || "",
        filters: {
          tribunal: filters.tribunal,
          class: filters.class,
          subject: filters.subject,
          startDate: filters.dateRange?.from?.toISOString(),
          endDate: filters.dateRange?.to?.toISOString(),
        },
        results_count: data?.length || 0,
      });
    }

    return data as JurisprudenceDocument[];
  },

  async saveSearchHistory(history: {
    user_id: string;
    company_id: string;
    query: string;
    filters: Record<string, Json | undefined>;
    results_count: number;
  }) {
    const { error } = await supabase.from("jurisprudence_history").insert(history);

    if (error) console.error("Error saving search history:", error);
  },

  async getHistory(userId: string) {
    const { data, error } = await supabase
      .from("jurisprudence_history")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;
    return data as JurisprudenceHistory[];
  },

  async getFavorites(userId: string) {
    const { data, error } = await supabase
      .from("jurisprudence_favorites")
      .select("*, document:jurisprudence_documents(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as JurisprudenceFavorite[];
  },

  async toggleFavorite(documentId: string, userId: string, companyId: string) {
    // Check if already favorite
    const { data: existing } = await supabase
      .from("jurisprudence_favorites")
      .select("id")
      .eq("document_id", documentId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("jurisprudence_favorites")
        .delete()
        .eq("id", existing.id);
      if (error) throw error;
      return false;
    } else {
      const { error } = await supabase.from("jurisprudence_favorites").insert({
        document_id: documentId,
        user_id: userId,
        company_id: companyId,
      });
      if (error) throw error;
      return true;
    }
  },
};
