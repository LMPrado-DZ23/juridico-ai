import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { contractIAService } from "../services/contractIAService";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const useContractInterview = (blueprintId: string) => {
  const { profile } = useAuth();
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [collectedData, setCollectedData] = useState<Record<string, any>>({});
  const [history, setHistory] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const initInterview = async () => {
      if (!profile || !blueprintId) return;

      try {
        const { data: existing } = await supabase
          .from("core_contract_interviews")
          .select("*")
          .eq("blueprint_id", blueprintId)
          .eq("user_id", profile.id)
          .eq("status", "in_progress")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (existing) {
          setInterviewId(existing.id);
          setCollectedData((existing.collected_data as Record<string, any>) || {});
          setHistory((existing.conversation_history as any[]) || []);
        } else {
          const newInterview = await contractIAService.createInterview(
            blueprintId,
            profile.company_id,
            profile.id,
          );
          setInterviewId(newInterview.id);
        }
      } catch (error) {
        console.error("Erro ao inicializar entrevista:", error);
        toast.error("Falha ao carregar motor de entrevista.");
      }
    };

    initInterview();
  }, [blueprintId, profile]);

  const processMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!interviewId || !profile) throw new Error("Entrevista não inicializada");

      setIsProcessing(true);

      const { data: aiResult, error: aiError } = await supabase.functions.invoke(
        "sofia-rag-engine",
        {
          body: {
            action: "extract_entities",
            query: message,
            context: collectedData,
            company_id: profile.company_id,
          },
        },
      );

      if (aiError) throw aiError;

      const newData = { ...collectedData, ...(aiResult?.extracted_data || {}) };
      const updatedHistory = [
        ...history,
        { role: "user", content: message },
        { role: "assistant", content: aiResult?.reply || "Entendido. Prossiga." },
      ];

      await contractIAService.updateInterviewData(interviewId, newData);

      await supabase
        .from("core_contract_interviews")
        .update({ conversation_history: updatedHistory })
        .eq("id", interviewId);

      return { newData, updatedHistory };
    },
    onSuccess: (data) => {
      setCollectedData(data.newData);
      setHistory(data.updatedHistory);
      setIsProcessing(false);
    },
    onError: (err: any) => {
      toast.error("Erro no processamento da Sofia: " + err.message);
      setIsProcessing(false);
    },
  });

  const calculateRisk = useCallback(() => {
    let score = 0;
    const valor = Number(collectedData.valor_aluguel) || 0;
    if (valor > 10000) score += 30;
    if (collectedData.garantia === "nenhuma") score += 50;
    const prazo = Number(collectedData.prazo_meses) || 0;
    if (prazo > 0 && prazo < 12) score += 20;

    if (score > 70) return "Alto";
    if (score > 30) return "Médio";
    return "Baixo";
  }, [collectedData]);

  return {
    interviewId,
    collectedData,
    history,
    sendMessage: processMessageMutation.mutateAsync,
    isProcessing,
    riskLevel: calculateRisk(),
  };
};
