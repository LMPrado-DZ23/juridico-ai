import { supabase } from "../../integrations/supabase/client";
import { getLogger } from "../logger/index";
import { UserProfile } from "../../types/auth";

const logger = getLogger("AuthService");

export const authService = {
  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      console.log("[AuthService] getProfile starting...", {
        userId,
        file: "src/services/auth/auth-service.ts",
        line: 11,
      });
      const { data, error } = await supabase
        .from("users")
        .select("*, role:roles(id, name, company_id)")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("[AuthService] DB Error fetching profile", {
          error: error.message,
          userId,
          file: "src/services/auth/auth-service.ts",
          line: 22,
        });
        return null;
      }

      if (!data) {
        console.warn("[AuthService] Profile NOT FOUND in public.users", {
          userId,
          file: "src/services/auth/auth-service.ts",
          line: 30,
        });
        return null;
      }

      console.log("[AuthService] Profile data found:", {
        id: data.id,
        role: (data.role as { name?: string } | null)?.name,
        company: data.company_id,
        file: "src/services/auth/auth-service.ts",
        line: 38,
      });

      // Fetch permissions if role exists
      let permissions: string[] = [];
      if (data?.role_id) {
        const { data: permData } = await supabase
          .from("role_permissions")
          .select(
            `
            permission:permissions(name)
          `,
          )
          .eq("role_id", data.role_id);

        if (permData) {
          permissions = permData
            .map((p) => (p.permission as { name?: string } | null)?.name)
            .filter((name): name is string => Boolean(name));
        }
      }

      return {
        ...(data as unknown as UserProfile),
        permissions,
      } as UserProfile;
    } catch (err) {
      logger.error("Unexpected error fetching user profile", { error: err, userId });
      return null;
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      logger.info("User signed out successfully");
    } catch (err) {
      logger.error("Error during sign out", { error: err });
      throw err;
    }
  },
};
