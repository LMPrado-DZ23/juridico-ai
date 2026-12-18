import { SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/integrations/supabase/types";
import { normalizeError } from "@/services/errors/normalize";
import { Err } from "@/types/result";

/**
 * Base abstract class for Supabase-based repositories
 */
export abstract class SupabaseRepository {
  constructor(protected supabase: SupabaseClient<Database>) {}

  protected handleError(error: unknown) {
    const normalized = normalizeError(error);
    return Err(normalized);
  }
}
