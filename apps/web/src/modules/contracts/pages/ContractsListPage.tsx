import { useState } from "react";
import { useContracts } from "../hooks/use-contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Filter, MoreHorizontal, FileSignature, Clock, Download, PenTool, Loader2 } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";
import { useDeleteContract } from "../hooks/use-contracts";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function ContractsListPage() {
  const [search, setSearch] = useState("");
  const [isSigning, setIsSigning] = useState<string | null>(null);
  const { profile } = useAuth();
  const { data: contracts, isLoading } = useContracts({ search });
  const deleteContract = useDeleteContract();

  const handleRequestSignature = async (contract: any) => {
    if (!profile?.id) return;
    
    setIsSigning(contract.id);
    try {
      const { error } = await supabase
        .from('contract_signatures')
        .insert({ 
          contract_id: contract.id, 
          status: 'pending', 
          company_id: profile.company_id,
          provider: 'manual',
          signer_email: contract.client?.email || 'email@pendente.com'
        } as any);

      if (error) throw error;
      toast.success("Solicitação de assinatura enviada!");
    } catch (error) {
      console.error("Erro ao solicitar assinatura:", error);
      toast.error("Erro ao solicitar assinatura.");
    } finally {
      setIsSigning(null);
    }
  };

  const handleDownloadPDF = async (contract: any) => {
    const metadata = (contract.metadata as any) || {};
    const filePath = metadata.file_path;

    if (!filePath) {
      toast.warning("Arquivo PDF não disponível. Visualize o contrato para gerar.");
      return;
    }

    try {
      const { data } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);
      
      if (data?.publicUrl) {
        window.open(data.publicUrl, '_blank');
      }
    } catch (error) {
      console.error("Erro ao obter URL do PDF:", error);
      toast.error("Erro ao baixar PDF.");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir este contrato?")) {
      await deleteContract.mutateAsync(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'signed': return <Badge className="bg-green-500/10 text-green-600 border-green-200">Assinado</Badge>;
      case 'pending': return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pendente</Badge>;
      case 'expired': return <Badge className="bg-red-500/10 text-red-600 border-red-200">Expirado</Badge>;
      case 'draft': return <Badge variant="secondary">Rascunho</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Contratos</h1>
          <p className="text-muted-foreground">Gerencie minutas, modelos e assinaturas digitais.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full" asChild>
            <Link to="/biblioteca-juridica">Modelos</Link>
          </Button>
          <PermissionGate permission="contract.create">
            <Button className="rounded-full" asChild>
              <Link to="/contratos/novo">
                <Plus className="mr-2 h-4 w-4" />
                Novo Contrato
              </Link>
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por título ou cliente..." 
            className="pl-10 rounded-full bg-card shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="rounded-full">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Contrato</TableHead>
              <TableHead>Vínculo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Versão</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Carregando contratos...
                </TableCell>
              </TableRow>
            ) : contracts?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic">
                  Nenhum contrato encontrado.
                </TableCell>
              </TableRow>
            ) : (
              contracts?.map((contract) => (
                <TableRow key={contract.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <FileSignature className="h-5 w-5 text-primary" />
                      <div className="flex flex-col min-w-0">
                        <Link to={`/contratos/${contract.id}` as any} className="font-semibold text-foreground hover:underline truncate max-w-[250px]">
                          {contract.title}
                        </Link>
                        <span className="text-[10px] text-muted-foreground uppercase">{contract.template?.name || 'Manual'}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {contract.client ? (
                      <div className="flex flex-col">
                        <span className="font-medium">{contract.client.name}</span>
                        {contract.process && <span className="text-[10px] text-muted-foreground">Processo: {contract.process.process_number}</span>}
                      </div>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(contract.status)}
                  </TableCell>
                  <TableCell className="text-sm font-mono">
                    v{contract.version}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(contract.created_at), 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/contratos/${contract.id}` as any}>Visualizar</Link>
                        </DropdownMenuItem>
                        <PermissionGate permission="contract.approve">
                          <DropdownMenuItem onClick={() => handleRequestSignature(contract)} disabled={isSigning === contract.id}>
                            {isSigning === contract.id ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <PenTool className="mr-2 h-4 w-4" />
                            )}
                            Solicitar Assinatura
                          </DropdownMenuItem>
                        </PermissionGate>
                        <DropdownMenuItem onClick={() => handleDownloadPDF(contract)}>
                          <Download className="mr-2 h-4 w-4" />
                          Baixar PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(contract.id)}>
                          Excluir
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Clock className="mr-2 h-4 w-4" />
                          Histórico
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
    </div>
  );
}