import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";

const unavailable = () => new IntegrationDisabledError("Sign Engine");

export const signatureService = {
  async listSignatures(_filters?: unknown): Promise<never> {
    throw unavailable();
  },
  async getSignature(_id: string): Promise<never> {
    throw unavailable();
  },
  async getSignatureHistory(_id: string): Promise<never> {
    throw unavailable();
  },
  async requestSignature(_data: unknown): Promise<never> {
    throw unavailable();
  },
  async updateStatus(_id: string): Promise<never> {
    throw unavailable();
  },
  async cancelSignature(_id: string): Promise<never> {
    throw unavailable();
  },
};
