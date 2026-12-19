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
    <div className="space-y-7">
      <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-primary/20 bg-primary/5">
            <Library className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Pesquisa / Fundamentação
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">
              Biblioteca e jurisprudência
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              Pesquisa e revisão de fontes com protocolo de fundamentação verificável.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 border border-primary/10 bg-primary/5 px-3 py-2 text-primary">
          <BadgeCheck size={18} />
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
            Serviço condicionado ao backend
          </span>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-8 h-auto w-full max-w-md justify-start gap-1 rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="search"
            className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Search className="h-4 w-4" />
            Pesquisa IA
          </TabsTrigger>
          <TabsTrigger
            value="favorites"
            className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Star className="h-4 w-4" />
            Favoritos
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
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
                <Card
                  key={fav.id}
                  className="rounded-md shadow-none transition-colors hover:border-primary/40"
                >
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
                      className="mt-4 w-full rounded-md text-[10px] font-bold uppercase"
                    >
                      Abrir Íntegra
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full border border-dashed bg-muted/10 py-20 text-center">
                <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground font-medium">Nenhum item favoritado.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card className="overflow-hidden rounded-md shadow-none">
            <CardContent className="p-0">
              {history && history.length > 0 ? (
                <div className="divide-y">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="p-6 hover:bg-muted/30 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center border bg-muted">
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
