import { useState } from "react";
import {
  Folder,
  File,
  Shield,
  Share2,
  Download,
  Eye,
  Clock,
  Lock,
  MoreVertical,
  ChevronRight,
  History,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataRoom, DataRoomFile, DataRoomFolder } from "../hooks/useDataRoom";

interface DataRoomBrowserProps {
  dataRoom: DataRoom;
}

export function DataRoomBrowser({ dataRoom }: DataRoomBrowserProps) {
  const [currentFolder, setCurrentFolder] = useState<DataRoomFolder | null>(null);

  const folders = currentFolder ? [] : dataRoom.folders;
  const files = currentFolder ? currentFolder.files : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Button
          variant="link"
          className="p-0 h-auto text-muted-foreground"
          onClick={() => setCurrentFolder(null)}
        >
          Data Room
        </Button>
        {currentFolder && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground font-medium">{currentFolder.name}</span>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {!currentFolder &&
          folders?.map((folder) => (
            <Card
              key={folder.id}
              className="cursor-pointer hover:border-primary/50 transition-colors group"
              onClick={() => setCurrentFolder(folder)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Folder className="h-5 w-5 text-blue-500 fill-blue-500/20" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{folder.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {folder.files?.length || 0} arquivos
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {currentFolder && (
        <div className="bg-card border rounded-xl overflow-hidden">
          <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Folder className="h-4 w-4 text-blue-500" />
              Arquivos em {currentFolder.name}
            </h3>
            <Badge
              variant="outline"
              className="bg-green-500/10 text-green-600 border-green-200 gap-1"
            >
              <Shield className="h-3 w-3" /> Contrato indisponível
            </Badge>
          </div>
          <div className="divide-y">
            {files?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <File className="h-12 w-12 mx-auto mb-4 opacity-10" />
                <p>Nenhum arquivo nesta pasta.</p>
              </div>
            ) : (
              files?.map((file: DataRoomFile) => (
                <div
                  key={file.id}
                  className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-8 w-8 rounded bg-muted flex items-center justify-center">
                      <File className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span>
                          {file.file_size == null
                            ? "Tamanho não informado"
                            : `${(file.file_size / 1024 / 1024).toFixed(2)} MB`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(file.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled
                      aria-label="Visualização indisponível"
                      title="Visualização indisponível: contrato documental ainda não disponível"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled
                      aria-label="Download indisponível"
                      title="Download indisponível: contrato documental ainda não disponível"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="gap-2" disabled>
                          <Share2 className="h-4 w-4" /> Compartilhamento indisponível
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2" disabled>
                          <History className="h-4 w-4" /> Histórico indisponível
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive" disabled>
                          <Lock className="h-4 w-4" /> Acesso indisponível
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
