import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceService, MarketplaceItemType } from "@/services/marketplace-service";
import { useAuth } from "@/hooks/use-auth";

export function useMarketplaceCategories() {
  return useQuery({
    queryKey: ["marketplace-categories"],
    queryFn: () => marketplaceService.listCategories(),
  });
}

export function useMarketplaceItems(
  filters: { category_id?: string; type?: MarketplaceItemType; search?: string } = {},
) {
  return useQuery({
    queryKey: ["marketplace-items", filters],
    queryFn: () => marketplaceService.listItems(filters),
  });
}

export function useMarketplaceFavorites() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["marketplace-favorites", user?.id],
    queryFn: () => {
      if (!user?.id) return [];
      return marketplaceService.getFavorites(user.id);
    },
    enabled: !!user?.id,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: ({ itemId, isFavorite }: { itemId: string; isFavorite: boolean }) => {
      if (!user?.id) throw new Error("Não autenticado");
      return marketplaceService.toggleFavorite(itemId, user.id, isFavorite);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace-favorites"] });
    },
  });
}

export function useRateItem() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: ({
      itemId,
      rating,
      comment,
    }: {
      itemId: string;
      rating: number;
      comment?: string;
    }) => {
      if (!user?.id) throw new Error("Não autenticado");
      return marketplaceService.rateItem(itemId, user.id, rating, comment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace-items"] });
    },
  });
}
