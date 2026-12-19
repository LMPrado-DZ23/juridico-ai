import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Library,
  ExternalLink,
  Scale,
  FileText,
  Quote,
  ShieldCheck,
  TrendingUp,
  Filter,
  ArrowRight,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { legalResearchService, LegalResource } from "../services/legalResearchService";
import { format } from "date-fns";

export function LegalResearchCentral() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LegalResource[]>([]);

  const searchMutation = useMutation({
    mutationFn: (q: string) => legalResearchService.search(q),
    onSuccess: (data) => {
      setResults(data);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    searchMutation.mutate(query);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-2 border-b border-border pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Consulta autorizada
        </p>
        <h2 className="font-serif text-2xl font-semibold tracking-tight flex items-center gap-3">
          <Library className="h-6 w-6 text-primary" /> Pesquisa jurídica
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Jurisprudência, legislação e precedentes com fonte, data e fundamentação revisáveis.
        </p>
      </div>

      <Card className="overflow-hidden rounded-md border-primary/20 bg-primary/5 shadow-none">
        <CardContent className="p-8">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Ex: Responsabilidade civil por erro médico em cirurgia plástica..."
                className="h-12 rounded-md border bg-background pl-12 text-base shadow-none focus-visible:ring-2 focus-visible:ring-primary"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="h-12 gap-2 rounded-md px-6 font-semibold"
              disabled={searchMutation.isPending}
            >
              {searchMutation.isPending ? "Pesquisando..." : "Pesquisar"}
              <ArrowRight size={20} />
            </Button>
          </form>
          <div className="flex gap-2 mt-4">
            {["Jurisprudência", "Legislação", "Súmulas", "Precedentes", "Teses"].map((cat) => (
              <Badge
                key={cat}
                variant="outline"
                className="bg-background/50 cursor-pointer hover:bg-primary/10 transition-colors"
              >
                {cat}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          {searchMutation.isPending ? (
            Array(3)
              .fill(0)
              .map((_, i) => <div key={i} className="h-40 rounded-md bg-muted animate-pulse" />)
          ) : results.length === 0 ? (
            <div className="border border-dashed bg-muted/10 py-20 text-center">
              <Library className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
              <p className="text-muted-foreground font-medium">
                Inicie uma pesquisa para visualizar os fundamentos.
              </p>
            </div>
          ) : (
            results.map((res) => (
              <Card
                key={res.id}
                className="overflow-hidden rounded-md border-l-4 border-l-primary shadow-none transition-colors hover:border-primary/60"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <Badge
                      variant="secondary"
                      className="text-[10px] font-black uppercase tracking-widest bg-primary/5 text-primary"
                    >
                      {res.tribunal}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <TrendingUp size={14} className="text-green-500" />
                      <span className="text-xs font-bold text-green-600">
                        {Math.round(res.relevance * 100)}% Relevância
                      </span>
                    </div>
                  </div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Scale className="h-5 w-5 text-muted-foreground" />
                    {res.title}
                  </CardTitle>
                  <p className="text-[10px] text-muted-foreground uppercase font-medium">
                    Decisão em:{" "}
                    {res.document_date ? format(new Date(res.document_date), "dd/MM/yyyy") : "N/A"}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative rounded-md bg-muted/30 p-4 text-sm italic">
                    <Quote className="absolute -left-2 -top-2 h-6 w-6 text-primary/20" />
                    {res.content}
                  </div>

                  {res.legal_basis && (
                    <div className="flex items-start gap-2 text-xs">
                      <ShieldCheck size={14} className="text-primary mt-0.5" />
                      <div>
                        <span className="font-black uppercase text-[9px] text-muted-foreground block mb-1">
                          Fundamentação Legal
                        </span>
                        <p className="font-semibold">{res.legal_basis}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-2 rounded-md text-[10px] font-bold"
                    >
                      <FileText size={12} /> Copiar Ementa
                    </Button>
                    {res.source_link && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-2 rounded-md border-primary/20 text-[10px] font-bold text-primary"
                      >
                        <ExternalLink size={12} /> Ver Fonte Oficial
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Filter size={16} /> Filtros de Pesquisa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-muted-foreground">Tribunais</p>
                <div className="flex flex-wrap gap-1">
                  {["STF", "STJ", "TST", "TSE", "TJs"].map((t) => (
                    <Badge key={t} variant="outline" className="text-[9px]">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-muted-foreground">Período</p>
                <select className="w-full bg-muted/50 border-none text-xs h-9 rounded-lg px-2">
                  <option>Últimos 12 meses</option>
                  <option>Últimos 5 anos</option>
                  <option>Histórico Total</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5 text-foreground shadow-none">
            <CardContent className="p-6 space-y-4 text-center">
              <ShieldCheck className="mx-auto h-8 w-8 text-primary opacity-70" />
              <h3 className="font-bold">Protocolo Sofia</h3>
              <p className="text-xs opacity-90 italic">
                A fundamentação só pode ser confirmada quando a fonte oficial e o retorno do serviço
                forem verificáveis.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
