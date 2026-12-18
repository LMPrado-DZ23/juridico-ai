import { useState } from "react";
import { useSignatures } from "../hooks/use-signatures";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MoreHorizontal, PenTool, Mail, Clock, CheckCircle2, XCircle, ExternalLink, RefreshCw } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { toast } from "sonner";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useNavigate } from "@tanstack/react-router";
import { signatureService as enterpriseSignatureService } from "../services/signature-service";
import { supabase } from "@/integrations/supabase/client";

export function SignaturesListPage() {
  const [search, setSearch] = useState("");
  const { data: signatures, isLoading } = useSignatures({ search });
  const navigate = useNavigate();

  const handleResendEmail = async (signatureId: string) => {
    try {
      const { error } = await supabase
        .from('contract_signatures' as any)
        .update({ status: 'pending', updated_at: new Date().toISOString() })
        .eq('id', signatureId);
      if (error) throw error;
      toast.success("Notificação reenviada!");
    } catch (error) {
      toast.error("Erro ao reenviar notificação.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'signed': return <Badge className="bg-green-500/10 text-green-600 border-green-200">Assinado</Badge>;
      case 'pending': return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pendente</Badge>;
      case 'viewed': return <Badge className="bg-blue-500/10 text-blue-600 border-blue-200">Visualizado</Badge>;
      case 'rejected': return <Badge className="bg-red-500/10 text-red-600 border-red-200">Recusado</Badge>;
      case 'expired': return <Badge variant="secondary">Expirado</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'signed': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-3xl font-bold tracking-tight">Assinaturas Digitais</h1><p className="text-muted-foreground">Monitore o status de coleta de assinaturas em seus documentos.</p></div>
        <PermissionGate permission="contract.approve">
          <Button className="rounded-full" onClick={() => navigate({ to: '/contratos' as any })}><PenTool className="mr-2 h-4 w-4" />Ir para Contratos</Button>
        </PermissionGate>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Buscar por signatário ou e-mail..." className="pl-10 rounded-full bg-card shadow-sm" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Button variant="outline" className="rounded-full" onClick={() => setSearch("")}> <Filter className="mr-2 h-4 w-4" /> Limpar </Button>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50"><TableRow><TableHead>Signatário</TableHead><TableHead>Documento / Provedor</TableHead><TableHead>Status</TableHead><TableHead>Última Atividade</TableHead><TableHead className="w-[50px]"></TableHead></TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">Carregando...</TableCell></TableRow> : (signatures as any[])?.length === 0 ? <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">Nenhuma solicitação encontrada.</TableCell></TableRow> : (signatures as any[])?.map((sig: any) => (
                <TableRow key={sig.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4"><div className="flex flex-col"><span className="font-semibold text-foreground">{sig.signer_name || 'Signatário'}</span><div className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" /> {sig.signer_email}</div></div></TableCell>
                  <TableCell><div className="flex flex-col"><span className="text-sm font-medium">{sig.contract?.title || 'Contrato'}</span><Badge variant="outline" className="w-fit text-[9px] uppercase mt-1 px-1 h-4">{sig.provider}</Badge></div></TableCell>
                  <TableCell><div className="flex items-center gap-2">{getStatusIcon(sig.status)}{getStatusBadge(sig.status)}</div></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(sig.updated_at), 'dd/MM/yyyy HH:mm')}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {sig.signing_url && <DropdownMenuItem onClick={() => window.open(sig.signing_url!, '_blank')}><ExternalLink className="mr-2 h-4 w-4" />Link de Assinatura</DropdownMenuItem>}
                        <DropdownMenuItem onClick={() => handleResendEmail(sig.id)}><Mail className="mr-2 h-4 w-4" />Reenviar E-mail</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { enterpriseSignatureService.updateStatus(sig.id).then(() => toast.success(sig.provider === 'manual' ? "Solicitação manual conferida." : "Status atualizado!")).catch((error: Error) => toast.error("Falha: " + error.message)); }}> <RefreshCw className="mr-2 h-4 w-4" /> Atualizar Status </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => { if(confirm("Deseja realmente cancelar?")) { enterpriseSignatureService.cancelSignature(sig.id).then(() => toast.success("Cancelada!")).catch((error: Error) => toast.error("Erro: " + error.message)); } }}>Cancelar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            }
          </TableBody>
        </Table>
      </div>
    </div>
  );
}