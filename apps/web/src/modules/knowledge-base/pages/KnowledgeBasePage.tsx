import { useState } from "react";
import { useKnowledgeDocuments } from "../hooks/use-knowledge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  BookOpen,
  Filter,
  MoreHorizontal,
  FileText,
  Database,
  Cpu,
  History,
  Tag,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KnowledgeUploadDialog } from "../components/KnowledgeUploadDialog";

export function KnowledgeBasePage() {
  const [search, setSearch] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const { data: documents, isLoading } = useKnowledgeDocuments({ search });

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "indexed":
        return <Badge className="bg-green-500/10 text-green-600 border-green-200">Indexado</Badge>;
      case "processing":
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-200">Processando</Badge>;
      case "error":
        return <Badge className="bg-red-500/10 text-red-600 border-red-200">Erro</Badge>;
      default:
        return <Badge variant="secondary">Pendente</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Biblioteca Jurídica</h1>
          <p className="text-muted-foreground">
            Base de conhecimento estratégica para consulta e treinamento de IA.
          </p>
        </div>
        <PermissionGate permission="settings.view">
          <Button className="rounded-full" onClick={() => setIsUploadOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Adicionar Documento
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-primary">
              Documentos Totais
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-green-600">
              Indexados (IA)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {documents?.filter((d) => d.status === "indexed").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Categorias Ativas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Última Indexação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium pt-2">Hoje, 09:42</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisa semântica em toda a biblioteca..."
            className="pl-10 rounded-full bg-card shadow-sm border-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="rounded-full bg-card">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Título / Versão</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Status IA</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Atualizado em</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Carregando biblioteca...
                </TableCell>
              </TableRow>
            ) : documents?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Nenhum documento na biblioteca.
                </TableCell>
              </TableRow>
            ) : (
              documents?.map((doc) => (
                <TableRow key={doc.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-foreground truncate max-w-[250px]">
                          {doc.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          v{doc.version}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal">
                      {doc.category}
                    </Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(doc.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {doc.tags?.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[9px] py-0 px-1">
                          {tag}
                        </Badge>
                      ))}
                      {doc.tags && doc.tags.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{doc.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(doc.updated_at), "dd/MM/yyyy", { locale: ptBR })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <FileText className="mr-2 h-4 w-4" />
                          Visualizar Conteúdo
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Cpu className="mr-2 h-4 w-4" />
                          Ver Fragmentos (Chunks)
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Tag className="mr-2 h-4 w-4" />
                          Gerenciar Tags
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <History className="mr-2 h-4 w-4" />
                          Histórico de Versões
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Remover</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mt-8">
        <Card className="border-none shadow-sm bg-card">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              Estatísticas de Armazenamento
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Total de Fragmentos (Chunks)</span>
              <span className="font-bold">0</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Vetores de Embedding</span>
              <span className="font-bold">0</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Consumo de Banco (Vectores)</span>
              <span className="font-bold">0 MB</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <KnowledgeUploadDialog open={isUploadOpen} onOpenChange={setIsUploadOpen} />
    </div>
  );
}
