import { supabase } from "@/integrations/supabase/client";
import { SignatureProvider, SignatureResponse } from "./types";
import { ZapSignProvider, ClickSignProvider } from "./providers";

class SignatureService {
  private providers: Record<string, SignatureProvider> = {
    zapsign: new ZapSignProvider(),
    clicksign: new ClickSignProvider()
  };

  private async getActiveProvider(companyId: string): Promise<SignatureProvider> {
    const { data: config } = await supabase
      .from('signature_providers')
      .select('*')
      .eq('company_id', companyId)
      .eq('is_active', true)
      .maybeSingle();

    if (!config || !this.providers[config.provider_name as string]) {
      // Fallback or throw
      return this.providers.zapsign as SignatureProvider; 
    }

    return this.providers[config.provider_name as string] as SignatureProvider;
  }

  async sendForSignature({
    contractId,
    documentId,
    signers
  }: {
    contractId?: string;
    documentId?: string;
    signers: Array<{ name: string; email: string }>;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('users').select('company_id').eq('id', user?.id || '').single();
    
    if (!profile) throw new Error("Company not found");
    const primarySigner = signers[0];
    if (!primarySigner?.email || !primarySigner?.name) {
      throw new Error("Informe nome e e-mail do signatário.");
    }

    // Get document/contract title
    let title = "Documento para Assinatura";
    if (contractId) {
      const { data: contract } = await supabase.from('contracts').select('title').eq('id', contractId).single();
      if (contract) title = contract.title;
    }

    const provider = await this.getActiveProvider(profile.company_id);
    let response: SignatureResponse = {
      id: `manual-${crypto.randomUUID()}`,
      external_id: `manual-${crypto.randomUUID()}`,
      status: 'pending'
    };

    const hasExternalProvider = provider.name !== 'zapsign' || Boolean((await supabase.from('signature_providers').select('api_key').eq('company_id', profile.company_id).eq('provider_name', provider.name).eq('is_active', true).maybeSingle()).data?.api_key);
    if (hasExternalProvider) {
      response = await provider.createSignature({
        document_name: title,
        signers
      });
    }

    // Persist in DB
    const signaturePayload = contractId ? {
      company_id: profile.company_id,
      contract_id: contractId,
      external_id: response.external_id,
      provider: hasExternalProvider ? provider.name : 'manual',
      status: response.status,
      signer_email: primarySigner.email,
      signer_name: primarySigner.name,
      signing_url: response.preview_url || response.url || null,
      metadata: { signers, provider: provider.name, mode: hasExternalProvider ? 'external' : 'internal_request' }
    } : null;

    if (signaturePayload) {
      const { data: contractSig, error } = await supabase
        .from('contract_signatures')
        .insert(signaturePayload)
        .select()
        .single();

      if (error) throw error;
      return { ...response, id: contractSig.id };
    }

    const documentSignaturePayload = {
      company_id: profile.company_id,
      document_id: documentId,
      external_id: response.external_id,
      provider_name: hasExternalProvider ? provider.name : 'manual',
      status: response.status,
      certificate_url: response.preview_url || response.url || null,
      evidence_data: { signers, provider: provider.name, mode: hasExternalProvider ? 'external' : 'internal_request' }
    };

    const { data: docSig, error } = await supabase
      .from('document_signatures')
      .insert(documentSignaturePayload)
      .select()
      .single();

    if (error) throw error;

    // Log event
    await supabase.from('signature_logs').insert({
      signature_id: docSig.id,
      event_type: 'sent',
      payload: { provider: provider.name, signers }
    });

    return { ...response, id: docSig.id };
  }

  async updateStatus(signatureId: string) {
    const { data: docSig } = await supabase
      .from('document_signatures')
      .select('*')
      .eq('id', signatureId)
      .single();

    if (!docSig || docSig.status === 'signed') return docSig;

    const provider = this.providers[docSig.provider_name];
    if (!provider) return docSig;

    const statusUpdate = await provider.getSignatureStatus(docSig.external_id!);

    if (statusUpdate.status !== docSig.status) {
      const { data: updated } = await supabase
        .from('document_signatures')
        .update({ 
          status: statusUpdate.status,
          certificate_url: statusUpdate.preview_url || statusUpdate.url || docSig.certificate_url,
          updated_at: new Date().toISOString()
        })
        .eq('id', signatureId)
        .select()
        .single();
      
      await supabase.from('signature_logs').insert({
        signature_id: signatureId,
        event_type: statusUpdate.status,
        payload: statusUpdate as any
      });

      return updated;
    }

    return docSig;
  }

  async cancelSignature(id: string): Promise<void> {
    const { data: sig } = await supabase.from('document_signatures').select('company_id').eq('id', id).single();
    if (!sig) throw new Error("Signature not found");

    const { error } = await supabase
      .from('document_signatures')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    await supabase.from('signature_logs').insert({
      signature_id: id,
      event_type: 'workflow_cancelled',
      payload: { reason: 'Cancelled by administrator' }
    });
  }
}

export const signatureService = new SignatureService();
