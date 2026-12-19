import { useState } from "react";
import { useDocuments } from "../hooks/use-documents";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  Upload,
  Filter,
  MoreHorizontal,
  FileText,
  Download,
  Eye,
  FileArchive,
  FileSpreadsheet,
  FileImage,
  Shield,
  FolderOpen,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDataRooms } from "../hooks/useDataRoom";
import { DataRoomBrowser } from "../components/DataRoomBrowser";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Plus, Lock } from "lucide-react";

export function DocumentsListPage() {
  const [search, setSearch] = useState("");
  const { data: documents, isLoading, isError: documentsError } = useDocuments({ search });
  const { data: dataRooms, isLoading: loadingDataRooms, isError: dataRoomsError } = useDataRooms();

  const getFileIcon = (fileType: string | null) => {
    if (!fileType) return <FileText className="h-5 w-5 text-muted-foreground" />;
    if (fileType.includes("pdf")) return <FileText className="h-5 w-5 text-red-500" />;
    if (fileType.includes("word") || fileType.includes("docx"))
      return <FileText className="h-5 w-5 text-blue-500" />;
    if (fileType.includes("excel") || fileType.includes("spreadsheet") || fileType.includes("xlsx"))
      return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
    if (fileType.includes("image")) return <FileImage className="h-5 w-5 text-purple-500" />;
    return <FileText className="h-5 w-5 text-muted-foreground" />;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "-";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Central Documental</h1>
          <p className="text-muted-foreground">
            Gestão de arquivos, versões e documentos do escritório.
          </p>
        </div>
        <Button
          className="w-full sm:w-auto rounded-full"
          disabled
          title="API de ingestão multipart ainda não disponível"
        >
          <Upload className="mr-2 h-4 w-4" />
          Upload indisponível
        </Button>
      </div>

      <Tabs defaultValue="central" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="central" className="gap-2">
            <FileText className="h-4 w-4" /> Central de Arquivos
          </TabsTrigger>
          <TabsTrigger value="dataroom" className="gap-2">
            <Shield className="h-4 w-4" /> Data Room Seguro
          </TabsTrigger>
        </TabsList>

        <TabsContent value="central" className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, conteúdo ou tags..."
                className="pl-10 rounded-full bg-card shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              className="rounded-full"
              disabled
              title="Filtros avançados ainda não possuem contrato operacional"
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtros
            </Button>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Documento</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Vínculo</TableHead>
                  <TableHead>Tamanho</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-32 text-center text-muted-foreground italic"
                    >
                      Carregando documentos...
                    </TableCell>
                  </TableRow>
                ) : documentsError ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <p className="font-medium text-foreground">Central Documental indisponível</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        O contrato seguro de documentos ainda não está disponível. Nenhum dado foi
                        carregado.
                      </p>
                    </TableCell>
                  </TableRow>
                ) : documents?.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-32 text-center text-muted-foreground italic"
                    >
                      Nenhum documento encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  documents?.map((doc) => (
                    <TableRow key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          {getFileIcon(doc.file_type)}
                          <div className="flex flex-col min-w-0">
                            <span
                              className="font-semibold text-foreground truncate max-w-[200px]"
                              title={doc.name}
                            >
                              {doc.name}
                            </span>
                            <div className="flex gap-1 mt-0.5">
                              {doc.tags?.map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="secondary"
                                  className="text-[9px] py-0 px-1 font-normal"
                                >
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal border-muted-foreground/20">
                          {doc.category?.name || "Sem categoria"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {doc.process ? (
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">Processo</span>
                            <span className="truncate max-w-[120px]">{doc.process.title}</span>
                          </div>
                        ) : doc.client ? (
                          <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground">Cliente</span>
                            <span className="truncate max-w-[120px]">{doc.client.name}</span>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatFileSize(doc.file_size)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(doc.created_at), "dd/MM/yyyy")}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Abrir ações do documento ${doc.name}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem disabled>
                              <Download className="mr-2 h-4 w-4" />
                              Download indisponível
                            </DropdownMenuItem>
                            <DropdownMenuItem disabled>
                              <Eye className="mr-2 h-4 w-4" />
                              OCR indisponível
                            </DropdownMenuItem>
                            <DropdownMenuItem disabled>
                              <FileArchive className="mr-2 h-4 w-4" />
                              Histórico indisponível
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" disabled>
                              Excluir (indisponível)
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="dataroom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingDataRooms ? (
              Array(3)
                .fill(0)
                .map((_, i) => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)
            ) : dataRoomsError ? (
              <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-xl">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="font-medium text-foreground">Data Room indisponível</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  O contrato seguro do Data Room ainda não está disponível. Nenhum dado foi
                  carregado.
                </p>
              </div>
            ) : dataRooms?.length === 0 ? (
              <div className="col-span-full py-12 text-center bg-muted/20 border-2 border-dashed rounded-xl">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="text-muted-foreground">Nenhum Data Room ativo.</p>
                <Button
                  variant="link"
                  className="gap-2"
                  disabled
                  title="Data Room ainda não possui contrato de criação"
                >
                  <Plus className="h-4 w-4" /> Área Segura indisponível
                </Button>
              </div>
            ) : (
              dataRooms?.map((room) => (
                <Card
                  key={room.id}
                  className="group hover:shadow-md transition-all overflow-hidden border-2 border-transparent hover:border-primary/20"
                >
                  <CardHeader className="p-5 border-b bg-muted/30">
                    <div className="flex items-center justify-between mb-2">
                      <Badge
                        variant="outline"
                        className="bg-primary/5 text-primary border-primary/20 gap-1 text-[10px]"
                      >
                        <Lock className="h-3 w-3" /> Proteção conforme contrato do servidor
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        disabled
                        title="Ações do Data Room ainda não possuem contrato"
                        aria-label={`Abrir ações do Data Room ${room.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                      <FolderOpen className="h-4 w-4 text-primary" />
                      {room.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5">
                    <DataRoomBrowser dataRoom={room} />
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
