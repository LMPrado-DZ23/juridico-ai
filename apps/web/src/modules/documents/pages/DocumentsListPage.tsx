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
import { Plus, Lock, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { DocumentUploadDialog } from "../components/DocumentUploadDialog";

export function DocumentsListPage() {
  const online = useOnlineStatus();
  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const { data: documents, isLoading, isError: documentsError } = useDocuments({ search }, online);
  const {
    data: dataRooms,
    isLoading: loadingDataRooms,
    isError: dataRoomsError,
  } = useDataRooms(online);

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
    <div className="space-y-7 px-4 py-6 sm:px-6 lg:py-8">
      <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Arquivo / Custódia documental
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Central Documental</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Envie arquivos para processos autorizados e acompanhe o inventário quando o servidor o
            disponibilizar. OCR, download e ações do Data Room seguem indisponíveis.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
            {online ? (
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            )}
            {online ? "Conexão disponível" : "Sem conexão · consultas pausadas"}
          </div>
          <Button
            className="w-full rounded-md sm:w-auto"
            disabled={!online}
            onClick={() => setUploadOpen(true)}
            title={online ? "Enviar documento a um processo autorizado" : "Conecte-se para enviar"}
          >
            <Upload className="mr-2 h-4 w-4" />
            Enviar documento
          </Button>
        </div>
      </header>

      <Tabs defaultValue="central" className="w-full">
        <TabsList className="mb-4 h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="central"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <FileText className="h-4 w-4" /> Central de Arquivos
          </TabsTrigger>
          <TabsTrigger
            value="dataroom"
            className="gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Shield className="h-4 w-4" /> Data Room Seguro
          </TabsTrigger>
        </TabsList>

        <TabsContent value="central" className="space-y-6">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, conteúdo ou tags..."
                className="rounded-md bg-card pl-10 shadow-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              className="rounded-md"
              disabled
              title="Filtros avançados ainda não possuem contrato operacional"
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtros
            </Button>
          </div>

          <div className="overflow-hidden rounded-md border bg-card shadow-none">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Documento</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Vínculo</TableHead>
                  <TableHead>Tamanho</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className="w-[50px]">
                    <span className="sr-only">Ações do documento</span>
                  </TableHead>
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
                ) : !online ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <p className="font-medium text-foreground">
                        Central Documental pausada offline
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Nenhuma consulta documental foi iniciada sem conexão.
                      </p>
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
            ) : !online ? (
              <div className="col-span-full border border-dashed bg-muted/20 py-12 text-center">
                <WifiOff className="mx-auto mb-4 h-10 w-10 text-muted-foreground opacity-40" />
                <p className="font-medium text-foreground">Data Room pausado offline</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Nenhuma consulta de área segura foi iniciada sem conexão.
                </p>
              </div>
            ) : dataRoomsError ? (
              <div className="col-span-full border border-dashed bg-muted/20 py-12 text-center">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="font-medium text-foreground">Data Room indisponível</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  O contrato seguro do Data Room ainda não está disponível. Nenhum dado foi
                  carregado.
                </p>
              </div>
            ) : dataRooms?.length === 0 ? (
              <div className="col-span-full border border-dashed bg-muted/20 py-12 text-center">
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
                  className="group overflow-hidden rounded-md shadow-none transition-colors border-primary/20 hover:border-primary/40"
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
      <DocumentUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
    </div>
  );
}
