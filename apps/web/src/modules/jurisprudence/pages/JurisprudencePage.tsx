import { useState } from "react";
import { LegalResearchCentral } from "../components/LegalResearchCentral";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Star, History as HistoryIcon, Library, BadgeCheck } from "lucide-react";
import { useJurisprudenceHistory, useJurisprudenceFavorites } from "../hooks/useJurisprudence";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function JurisprudencePage() {
  const [activeTab, setActiveTab] = useState("search");
  const { data: favorites } = useJurisprudenceFavorites();
  const { data: history } = useJurisprudenceHistory();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Library className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Biblioteca e Jurisprudência</h1>
            <p className="text-muted-foreground">
              Motor de busca inteligente com protocolo de fundamentação Sofia.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-primary bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
          <BadgeCheck size={18} />
          <span className="text-xs font-black uppercase tracking-tighter">
            Sofia Legal Research Ativo
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3 mb-8">
          <TabsTrigger value="search" className="flex items-center gap-2 rounded-full">
            <Search className="h-4 w-4" />
            Pesquisa IA
          </TabsTrigger>
          <TabsTrigger value="favorites" className="flex items-center gap-2 rounded-full">
            <Star className="h-4 w-4" />
            Favoritos
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2 rounded-full">
            <HistoryIcon className="h-4 w-4" />
            Histórico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search">
          <LegalResearchCentral />
        </TabsContent>

        <TabsContent value="favorites">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites && favorites.length > 0 ? (
              favorites.map((fav) => (
                <Card key={fav.id} className="rounded-2xl hover:shadow-md transition-all">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="text-[10px]">
                        {fav.document?.tribunal}
                      </Badge>
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    </div>
                    <CardTitle className="text-base line-clamp-2 mt-2">
                      {fav.document?.class}
                    </CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold">
                      {fav.document?.number}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground line-clamp-3 italic bg-muted/30 p-3 rounded-lg">
                      {fav.document?.summary}
                    </p>
                    <Button
                      variant="ghost"
                      className="w-full mt-4 text-[10px] font-bold uppercase rounded-full"
                    >
                      Abrir Íntegra
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-muted/10 rounded-3xl border-2 border-dashed">
                <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground font-medium">Nenhum item favoritado.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card className="rounded-3xl overflow-hidden">
            <CardContent className="p-0">
              {history && history.length > 0 ? (
                <div className="divide-y">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-6 hover:bg-muted/30 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                          <Search className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-bold text-sm">
                            {item.query || "Pesquisa por contexto"}
                          </p>
                          <p className="text-[10px] text-muted-foreground uppercase">
                            {format(new Date(item.created_at), "dd/MM/yyyy HH:mm")}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-[10px]">
                        {item.results_count} resultados
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-20 text-center text-muted-foreground">Histórico vazio.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
