import { useState } from "react";
import { useClients } from "../hooks/use-crm";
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
import { Search, UserPlus, Filter, MoreHorizontal, Download } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";
import { ClientFormDialog } from "../components/ClientFormDialog";
import { useDeleteClient } from "../hooks/use-crm";
import { Client } from "../types";
import { downloadCsv } from "@/lib/csv";

export function CRMPage() {
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | undefined>();
  const { data: clients, isLoading, isError } = useClients({ search });
  const deleteClient = useDeleteClient();

  const handleExport = () => {
    if (isLoading) {
      toast.warning("Aguarde o carregamento dos clientes antes de exportar.");
      return;
    }
    if (isError) {
      toast.error("Não foi possível carregar os clientes para exportação.");
      return;
    }
    if (!clients || clients.length === 0) {
      toast.warning("Nenhum cliente para exportar.");
      return;
    }
    const headers = ["Nome", "E-mail", "Telefone", "Tipo", "Status", "Categoria"];
    const rows = clients.map((c) => [
      c.name,
      c.email || "",
      c.phone || "",
      c.legal_entity?.type === "individual" ? "PF" : "PJ",
      c.status,
      c.category || "",
    ]);
    const started = downloadCsv(`clientes_${new Date().toISOString().split("T")[0]}.csv`, [
      headers,
      ...rows,
    ]);
    if (started) toast.success("Download dos clientes iniciado.");
    else toast.error("Não foi possível iniciar o download dos clientes.");
  };

  const handleEdit = (client: Client) => {
    setSelectedClient(client);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Deseja realmente excluir este cliente?")) {
      await deleteClient.mutateAsync(id);
    }
  };

  const handleNew = () => {
    setSelectedClient(undefined);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">CRM Jurídico</h1>
          <p className="text-muted-foreground">Gerencie seus clientes e leads em um só lugar.</p>
        </div>
        <div className="flex gap-2">
          <PermissionGate permission="crm.export">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </PermissionGate>
          <PermissionGate permission="crm.create">
            <Button className="w-full sm:w-auto" onClick={handleNew}>
              <UserPlus className="mr-2 h-4 w-4" />
              Novo Cliente
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou documento..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground italic">
                  Carregando clientes...
                </TableCell>
              </TableRow>
            ) : clients?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground italic">
                  Nenhum cliente encontrado.
                </TableCell>
              </TableRow>
            ) : (
              clients?.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">
                    <Link
                      to="/crm/$clientId"
                      params={{ clientId: client.id }}
                      className="hover:underline"
                    >
                      {client.name}
                    </Link>
                    <div className="flex gap-1 mt-1">
                      {client.tags?.map((tag) => (
                        <Badge key={tag.id} variant="outline" className="text-[10px] py-0 px-1">
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {client.legal_entity?.type === "individual" ? "PF" : "PJ"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        client.status === "active"
                          ? "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                          : ""
                      }
                    >
                      {client.status === "active" ? "Ativo" : client.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{client.category || "-"}</TableCell>
                  <TableCell>
                    <div className="text-xs">{client.email}</div>
                    <div className="text-xs text-muted-foreground">{client.phone}</div>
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
                          <Link to="/crm/$clientId" params={{ clientId: client.id }}>
                            Ver Detalhes
                          </Link>
                        </DropdownMenuItem>
                        <PermissionGate permission="crm.edit">
                          <DropdownMenuItem onClick={() => handleEdit(client)}>
                            Editar
                          </DropdownMenuItem>
                        </PermissionGate>
                        <PermissionGate permission="crm.delete">
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(client.id)}
                          >
                            Excluir
                          </DropdownMenuItem>
                        </PermissionGate>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ClientFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        client={selectedClient}
      />
    </div>
  );
}
