import { AlertTriangle, BookOpen, FileSearch, Lock, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function KnowledgeBasePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-7 p-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">
            Biblioteca / governança documental
          </p>
          <Badge variant="outline" className="gap-1.5">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Integração não homologada
          </Badge>
        </div>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Biblioteca Jurídica</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Organize fontes autorizadas para consulta, revisão e futura indexação assistida.
          </p>
        </div>
      </header>

      <Alert role="status">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Biblioteca indisponível neste ambiente</AlertTitle>
        <AlertDescription>
          Nenhum documento, fragmento, tag, estatística ou status de indexação foi carregado. A
          biblioteca será habilitada somente com contrato FastAPI tenant-scoped para Storage
          privado, upload validado, extração, indexação, retenção e auditoria.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              Fontes sob controle
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            A identidade autenticada e o tenant determinam quais materiais poderão ser acessados.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileSearch className="h-4 w-4 text-primary" aria-hidden="true" />
              Indexação verificável
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Fragmentos e embeddings só aparecerão após processamento rastreável e contrato de fontes
            validado.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
              Ações protegidas
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Upload, exclusão, versionamento e consulta permanecem bloqueados até autorização
            server-side.
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Estado do acervo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Nenhum documento ou resultado de pesquisa semântica está disponível para exibição.</p>
          <p>
            A futura implementação deverá oferecer estados de carregamento, vazio, erro, sem
            permissão, sessão expirada e sucesso sem vazar dados entre tenants.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
