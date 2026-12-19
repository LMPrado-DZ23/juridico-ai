export type SignatureProviderName = "zapsign" | "clicksign";

export interface SignatureResponse {
  id: string;
  external_id: string;
  status: "pending" | "signed" | "rejected" | "error" | "canceled" | "expired";
  url?: string;
  preview_url?: string;
  hash?: string;
  metadata?: Record<string, unknown>;
}

export interface SignatureProvider {
  name: SignatureProviderName;
  createSignature(payload: {
    document_name: string;
    pdf_base64?: string;
    signers: Array<{ name: string; email: string }>;
  }): Promise<SignatureResponse>;

  getSignatureStatus(external_id: string): Promise<SignatureResponse>;
}
