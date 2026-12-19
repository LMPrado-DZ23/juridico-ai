import { IntegrationDisabledError } from "@/components/feedback/IntegrationDisabledBanner";

export const marketplaceService = {
  async listTemplates() {
    throw new IntegrationDisabledError("Marketplace");
  },
};
