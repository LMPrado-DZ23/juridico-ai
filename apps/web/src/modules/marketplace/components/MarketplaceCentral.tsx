import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

import {
  ShoppingBag,
  Search,
  Star,
  Heart,
  Download,
  FileText,
  Scale,
  Zap,
  BookOpen,
  Brain,
  Filter,
} from "lucide-react";
import {
  useMarketplaceCategories,
  useMarketplaceItems,
  useMarketplaceFavorites,
  useToggleFavorite,
} from "@/hooks/use-marketplace";
import { MarketplaceItemType, MarketplaceItemWithCategory } from "@/services/marketplace-service";
import { cn } from "@/lib/utils";

export function MarketplaceCentral() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [selectedType] = useState<MarketplaceItemType | undefined>();

  const { data: categories } = useMarketplaceCategories();
  const { data: items, isLoading } = useMarketplaceItems({
    search: debouncedSearch,
    category_id: selectedCategory,
    type: selectedType,
  });
  const { data: favorites } = useMarketplaceFavorites();
  const toggleFavorite = useToggleFavorite();

  const handleInstall = async (item: MarketplaceItemWithCategory) => {
    try {
      // 1. Registrar instalação
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Faça login para instalar.");
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("company_id")
        .eq("id", user.id)
        .single();
      if (!profile) {
        toast.error("Perfil não encontrado.");
        return;
      }

      // 2. Incrementar contador de instalações
      await supabase
        .from("marketplace_items")
        .update({
          install_count: (item.install_count || 0) + 1,
        })
        .eq("id", item.id);

      // 3. Baseado no tipo, instalar o item no sistema
      if (item.type === "contract_template" && item.content) {
        // Instalar como template de contrato
        await supabase.from("contract_templates").insert({
          company_id: profile.company_id,
          name: item.title,
          content:
            typeof item.content === "string" ? item.content : JSON.stringify(item.content ?? {}),
          category: item.category_id || "marketplace",
        });
        toast.success(`"${item.title}" instalado em Contratos > Modelos!`);
      } else if (item.type === "checklist" && item.content) {
        // Instalar como template de checklist
        await supabase.from("checklist_templates").insert({
          name: item.title,
          description: item.description,
          category: item.category_id || "marketplace",
        });
        toast.success(`"${item.title}" instalado em Workflow > Checklists!`);
      } else {
        toast.success(`"${item.title}" instalado com sucesso!`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Erro ao instalar. Tente novamente.");
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "contract_template":
        return <FileText className="h-4 w-4" />;
      case "petition":
        return <Scale className="h-4 w-4" />;
      case "checklist":
        return <Zap className="h-4 w-4" />;
      case "workflow":
        return <Zap className="h-4 w-4" />;
      case "playbook":
        return <BookOpen className="h-4 w-4" />;
      case "sofia_template":
        return <Brain className="h-4 w-4" />;
      default:
        return <ShoppingBag className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <ShoppingBag className="h-8 w-8 text-primary" />
            Marketplace Jurídico
          </h1>
          <p className="text-muted-foreground italic">
            Acelere seu escritório com templates e fluxos validados pela comunidade.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() =>
              toast.info("Funcionalidade em desenvolvimento", {
                description: "Seus itens instalados aparecerão aqui em breve.",
              })
            }
          >
            Meus Itens
          </Button>
          <Button
            className="rounded-full bg-primary/90"
            onClick={() =>
              toast.info("Como publicar", {
                description:
                  "Para publicar um item no marketplace, entre em contato: marketplace@dz23.com.br",
              })
            }
          >
            Publicar Item
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar modelos, petições, checklists..."
            className="pl-10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="rounded-xl flex items-center gap-2">
          <Filter size={16} /> Filtros
        </Button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        <Button
          variant={!selectedCategory ? "default" : "outline"}
          className="rounded-full shrink-0"
          onClick={() => setSelectedCategory(undefined)}
        >
          Tudo
        </Button>
        {categories?.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? "default" : "outline"}
            className="rounded-full shrink-0"
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10">
        {isLoading ? (
          Array(8)
            .fill(0)
            .map((_, i) => (
              <Card
                key={`skeleton-${i}`}
                className="rounded-3xl border-2 border-border/50 bg-card/50 overflow-hidden"
              >
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <Skeleton className="h-6 w-24 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                  <Skeleton className="h-7 w-3/4" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                  <div className="pt-4 border-t flex justify-between items-end">
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-12" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-9 w-24 rounded-2xl" />
                  </div>
                </div>
              </Card>
            ))
        ) : !items || items.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-muted/10 rounded-2xl border-2 border-dashed">
            <ShoppingBag className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
            <p className="text-muted-foreground font-medium">
              Nenhum item encontrado no marketplace.
            </p>
          </div>
        ) : (
          items.map((item) => {
            if (!item || !item.id) return null;
            const content = item.content;
            const isSofia =
              item.type === "sofia_template" ||
              (content !== null &&
                typeof content === "object" &&
                !Array.isArray(content) &&
                "blueprint_id" in content);
            const isPremium = (Number(item.price_estimated) || 0) > 0;
            const isPopular = (Number(item.install_count) || 0) > 100;
            const isNew = item.created_at
              ? new Date(item.created_at).getTime() > new Date().getTime() - 7 * 24 * 60 * 60 * 1000
              : false;

            return (
              <Card
                key={item.id}
                className={cn(
                  "group relative border-2 border-border/50 hover:border-primary/40 transition-all duration-300 hover:shadow-xl overflow-hidden rounded-3xl flex flex-col bg-card/50 backdrop-blur-sm",
                  isSofia && "hover:border-purple-500/40",
                )}
              >
                {isSofia && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-primary to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}

                <CardHeader className="p-5 pb-2">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1",
                          isSofia &&
                            "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
                        )}
                      >
                        {getIcon(item.type)}
                        <span>{item.category?.name || item.category_name || "Geral"}</span>
                      </Badge>

                      {isSofia && (
                        <Badge className="bg-gradient-to-r from-purple-600 to-primary text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border-none">
                          IA Sofia
                        </Badge>
                      )}

                      {isNew && (
                        <Badge
                          variant="outline"
                          className="bg-green-50 text-green-600 border-green-200 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
                        >
                          ✨ Novo
                        </Badge>
                      )}

                      {isPopular && (
                        <Badge
                          variant="outline"
                          className="bg-orange-50 text-orange-600 border-orange-200 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800"
                        >
                          🔥 Viral
                        </Badge>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full bg-background/50 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-background"
                      onClick={() =>
                        toggleFavorite.mutate({
                          itemId: item.id,
                          isFavorite: favorites?.includes(item.id) || false,
                        })
                      }
                    >
                      <Heart
                        className={cn(
                          "h-4 w-4 transition-colors",
                          favorites?.includes(item.id)
                            ? "fill-red-500 text-red-500"
                            : "text-muted-foreground",
                        )}
                      />
                    </Button>
                  </div>

                  <CardTitle className="text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors">
                    {item.title}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground/80 line-clamp-2 min-h-[32px] font-medium leading-relaxed">
                    {item.description}
                  </p>
                </CardHeader>

                <CardContent className="p-5 pt-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={cn(
                              "h-3 w-3",
                              s <= (Number(item.avg_rating) || 5)
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/20",
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {Number(item.install_count) || 0}+ downloads
                      </span>
                    </div>

                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4 opacity-70 group-hover:opacity-100 transition-opacity">
                        {item.tags.slice(0, 3).map((tag: string) => (
                          <span
                            key={tag}
                            className="text-[9px] bg-muted px-2 py-0.5 rounded-md font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-border/40 pt-4 mt-auto">
                    <div className="flex flex-col">
                      <span
                        className={cn(
                          "text-[10px] font-black tracking-widest uppercase",
                          isPremium ? "text-amber-600 dark:text-amber-400" : "text-primary",
                        )}
                      >
                        {isPremium ? "Premium" : "Gratuito"}
                      </span>
                      {isPremium && (
                        <span className="text-sm font-bold">R$ {item.price_estimated}</span>
                      )}
                    </div>

                    <Button
                      size="sm"
                      className={cn(
                        "h-9 rounded-2xl text-xs font-bold px-5 flex items-center gap-2 transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0",
                        isSofia &&
                          "bg-gradient-to-r from-purple-600 to-primary hover:from-purple-700 hover:to-primary border-none",
                      )}
                      onClick={() => handleInstall(item)}
                    >
                      <Download size={14} className="group-hover:animate-bounce" />
                      Obter
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
