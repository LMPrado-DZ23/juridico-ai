import { useQuery } from "@tanstack/react-query";
import { externalApiService } from "@/services/external/external-api-service";

export function useViaCep(cep: string) {
  const cleanCep = cep?.replace(/\D/g, "") || "";
  return useQuery({
    queryKey: ["viacep", cleanCep],
    queryFn: () => externalApiService.fetchViaCep(cleanCep),
    enabled: cleanCep.length === 8,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours cache
  });
}

export function useCnpj(cnpj: string) {
  const cleanCnpj = cnpj?.replace(/\D/g, "") || "";
  return useQuery({
    queryKey: ["cnpj", cleanCnpj],
    queryFn: () => externalApiService.fetchCnpj(cleanCnpj),
    enabled: cleanCnpj.length === 14,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours cache
  });
}

export function useProcessLookup(processNumber: string) {
  return useQuery({
    queryKey: ["process-lookup", processNumber],
    queryFn: () => externalApiService.fetchProcessData(processNumber),
    enabled: !!processNumber && processNumber.length >= 20,
  });
}
