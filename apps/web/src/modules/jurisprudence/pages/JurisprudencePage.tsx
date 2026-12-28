import { DiligenceEntry } from "../components/DiligenceEntry";
import { DILIGENCIA_CONTRACT_VERIFIED } from "../contracts/diligencia";
import { BadgeCheck, Library, Lock, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function JurisprudencePage() {
  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-primary/20 bg-primary/5">
            <Library className="h-5 w-5 text-primary" aria-hidden="true" />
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
          <BadgeCheck size={18} aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
            Contrato condicionado ao backend
          </span>
        </div>
      </header>

      {DILIGENCIA_CONTRACT_VERIFIED ? (
        <DiligenceEntry />
      ) : (
        <>
          <Alert role="status" aria-live="polite">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Pesquisa jurídica indisponível neste ambiente</AlertTitle>
            <AlertDescription>
              A pesquisa só será habilitada quando o contrato FastAPI tenant-scoped, o conector de
              fontes com vigência temporal, a validação determinística de citações e as permissões
              da sessão forem homologados.
            </AlertDescription>
          </Alert>

          <Card className="rounded-md border-border bg-card shadow-none">
            <CardHeader className="border-b border-border">
              <CardTitle className="flex items-center gap-2 font-serif font-normal">
                <Search className="h-5 w-5 text-primary" aria-hidden="true" />
                Pesquisa e validação de citações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-6 text-sm text-muted-foreground">
              <p>
                Nenhuma consulta, histórico, favorito, fonte ou análise foi carregada pela
                interface.
              </p>
              <p className="text-xs leading-5">
                Resultados, datas, relevância e fundamentação não são apresentados como dados reais
                sem resposta verificável do serviço autorizado.
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
