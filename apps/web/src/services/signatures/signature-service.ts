import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";

const unavailable = () => new IntegrationDisabledError("Sign Engine");

class SignatureService {
  async listSignatures(_filters?: unknown): Promise<never> {
    throw unavailable();
  }

  async sendForSignature(_payload: unknown): Promise<never> {
    throw unavailable();
  }

  async updateStatus(_signatureId: string): Promise<never> {
    throw unavailable();
  }

  async cancelSignature(_id: string): Promise<never> {
    throw unavailable();
  }
}

export const signatureService = new SignatureService();
