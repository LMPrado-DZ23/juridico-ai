import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";
import { SignatureProvider, SignatureResponse } from "./types";

const unavailable = () => new IntegrationDisabledError("Sign Engine");

export class ZapSignProvider implements SignatureProvider {
  name: "zapsign" = "zapsign";

  async createSignature(_payload: {
    document_name: string;
    pdf_base64?: string;
    signers: Array<{ name: string; email: string }>;
  }): Promise<SignatureResponse> {
    throw unavailable();
  }

  async getSignatureStatus(_externalId: string): Promise<SignatureResponse> {
    throw unavailable();
  }
}

export class ClickSignProvider implements SignatureProvider {
  name: "clicksign" = "clicksign";

  async createSignature(_payload: {
    document_name: string;
    pdf_base64?: string;
    signers: Array<{ name: string; email: string }>;
  }): Promise<SignatureResponse> {
    throw unavailable();
  }

  async getSignatureStatus(_externalId: string): Promise<SignatureResponse> {
    throw unavailable();
  }
}
