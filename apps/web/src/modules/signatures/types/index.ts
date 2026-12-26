import { Database } from "@/integrations/supabase/types";

export type SignatureStatus = "pending" | "viewed" | "signed" | "rejected" | "expired";
export type SignatureProvider = "clicksign" | "zapsign" | "docusign";

export type ContractSignature = Database["public"]["Tables"]["contract_signatures"]["Row"] & {
  contract?: { id: string; title: string } | null;
};

export type SignatureEvent = Database["public"]["Tables"]["signature_events"]["Row"];

export interface SignatureFilters {
  status?: SignatureStatus;
  provider?: SignatureProvider;
  search?: string;
}

export interface RequestSignatureData {
  contract_id: string;
  provider: SignatureProvider;
  signer_email: string;
  signer_name: string;
  expires_at?: string;
}
