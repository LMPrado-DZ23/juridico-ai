import { AdminAiKeyPanel } from "@/modules/ai-keys/AdminAiKeyPanel";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  Shield,
  CreditCard,
  Users as UsersIcon,
  UserPlus,
  MoreVertical,
  UserCog,
  Trash2,
  Lock,
  CheckCircle2,
  AlertCircle,
  WifiOff,
} from "lucide-react";
import { PermissionGate } from "../../components/auth/PermissionGate";
import { useAuth } from "../../hooks/use-auth";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "../../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { useOnlineStatus } from "../../hooks/use-online-status";
import { CookiePreferencesButton } from "../../components/legal/CookieBanner";

export const Route = createFileRoute("/configuracoes/")({
  head: () => ({
    meta: [
      { title: "Configurações — DZ23 Jurídico.IA" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});

type AdminPermission = { name?: string | null };
type AdminRolePermission = { permissions?: AdminPermission | null };
type AdminRole = { id: string; name: string; role_permissions?: AdminRolePermission[] };
type AdminUser = {
  id: string;
  full_name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  role_id?: string | null;
  role?: { id: string; name: string } | null;
};

export function SettingsPage() {
  const { profile, loading } = useAuth();
  const online = useOnlineStatus();
  const [inviteEmail, setInviteEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [newRoleId, setNewRoleId] = useState("");
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  if (loading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      </div>
    );
  }

  if (!profile) return null;
  // O contrato FastAPI de administração ainda não foi registrado no inventário.
  // Não consultar Supabase nem fabricar usuários, papéis, cotas ou convites locais.
  const users: AdminUser[] = [];
  const roles: AdminRole[] = [];
  const rolePermissions: AdminRole[] = [];
  const adminDataUnavailable = true;
  const currentUsers = 0;
  const maxUsers = 1;
  const isLimitReached = true;
  const unavailableAction = () =>
    toast.error(
      "Função indisponível até o contrato administrativo do backend ser disponibilizado.",
    );
  const inviteMutation = {
    isPending: false,
    mutate: (_payload?: unknown) => unavailableAction(),
  };
  const updateRoleMutation = {
    isPending: false,
    mutate: (_payload?: unknown) => unavailableAction(),
  };
  const removeAccessMutation = {
    isPending: false,
    mutate: (_payload?: unknown) => unavailableAction(),
  };

  return (
    <PermissionGate permission="settings.view">
      <div className="space-y-7 px-4 py-6 sm:px-6 lg:py-8">
        <header className="flex flex-col gap-5 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              Controles / Administração
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Configurações</h1>
            <CookiePreferencesButton />
            <p className="text-sm leading-6 text-muted-foreground">
              Permissões, política de dados e integrações do ambiente. Alterações administrativas
              dependem de contrato autorizado no servidor.
            </p>
          </div>
          <div
            className="flex items-center gap-2 text-xs text-muted-foreground"
            role="status"
            aria-live="polite"
          >
            {online ? (
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            )}
            {online ? "Conexão disponível" : "Sem conexão · alterações pausadas"}
          </div>
        </header>

        {adminDataUnavailable && (
          <Alert className="rounded-md border-l-4 border-l-warning">
            <Lock className="h-4 w-4" />
            <AlertTitle>Administração indisponível neste ambiente</AlertTitle>
            <AlertDescription>
              Usuários, papéis, cotas, orçamento e provedores só serão exibidos ou alterados após a
              API autorizada disponibilizar os contratos administrativos. Nenhum dado é fabricado ou
              gravado pelo navegador. {online ? "" : "Sem conexão: nenhuma chamada será iniciada."}
            </AlertDescription>
          </Alert>
        )}

        <Alert role="status" aria-live="polite" className="rounded-md border-l-4 border-l-muted">
          <Shield className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Completude dos autos não se aplica a este painel</AlertTitle>
          <AlertDescription>
            Este painel administrativo não recebe arquivos nem páginas dos autos. Limites de
            usuários, cotas e provedores são dimensões separadas e não declaram os autos completos.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="usuarios" className="w-full">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger
              value="usuarios"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <UsersIcon size={16} /> Usuários
            </TabsTrigger>
            <TabsTrigger
              value="permissoes"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <Shield size={16} /> Permissões
            </TabsTrigger>
            <TabsTrigger
              value="planos"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <CreditCard size={16} /> Planos
            </TabsTrigger>
            <TabsTrigger
              value="provedores"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Provedores
            </TabsTrigger>
            <TabsTrigger
              value="dados"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Política de dados
            </TabsTrigger>
            <TabsTrigger
              value="cotas"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Cotas
            </TabsTrigger>
            <TabsTrigger
              value="auditoria"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Auditoria
            </TabsTrigger>
            <TabsTrigger
              value="mcp"
              className="flex items-center gap-2 rounded-none border-b-2 border-transparent px-3 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              MCP
            </TabsTrigger>
          </TabsList>

          <TabsContent value="usuarios" className="mt-6 space-y-6">
            <Card className="rounded-md shadow-none bg-card overflow-hidden">
              <CardHeader className="pb-2 bg-muted/20">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Utilização de Seats
                  <Badge variant="outline" className="text-[10px]">
                    {adminDataUnavailable
                      ? "Indisponível"
                      : isLimitReached
                        ? "Limite atingido"
                        : "Disponível"}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span>
                      {adminDataUnavailable
                        ? "Dados de assentos indisponíveis"
                        : `${currentUsers} de ${maxUsers} usuários utilizados`}
                    </span>
                    {!adminDataUnavailable && (
                      <span>{Math.round((currentUsers / maxUsers) * 100)}%</span>
                    )}
                  </div>
                  {!adminDataUnavailable && (
                    <Progress value={(currentUsers / maxUsers) * 100} className="h-1.5" />
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Gestão de Equipe</h3>
              <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="gap-2 rounded-md"
                    disabled={adminDataUnavailable || isLimitReached}
                    onClick={(e) => {
                      if (isLimitReached) {
                        e.preventDefault();
                        toast.error("Limite de usuários atingido. Faça upgrade do seu plano.");
                      }
                    }}
                  >
                    <UserPlus size={16} /> Convidar Usuário
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Convidar Novo Membro</DialogTitle>
                    <DialogDescription>
                      O convite será habilitado quando o contrato administrativo do backend estiver
                      disponível.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        placeholder="email@exemplo.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Papel / Cargo</Label>
                      <Select value={selectedRole} onValueChange={setSelectedRole}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um papel" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles?.map((role) => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={unavailableAction} disabled>
                      {inviteMutation.isPending ? "Enviando..." : "Enviar Convite"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="rounded-md shadow-none">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[80px]">Membro</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Papel</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]">
                      <span className="sr-only">Ações do usuário</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-sm text-muted-foreground">
                        Nenhum usuário foi carregado: o contrato administrativo ainda está
                        indisponível.
                      </TableCell>
                    </TableRow>
                  )}
                  {users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0 overflow-hidden">
                            {u.avatar_url ? (
                              <img src={u.avatar_url} className="h-full w-full object-cover" />
                            ) : (
                              u.full_name?.substring(0, 2).toUpperCase() || "US"
                            )}
                          </div>
                          <span className="text-sm font-medium truncate max-w-[150px]">
                            {u.full_name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="font-normal capitalize border-muted-foreground/20"
                        >
                          {u.role?.name || "Sem papel"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-green-500/10 text-green-600 border-green-200 gap-1 font-medium"
                        >
                          <CheckCircle2 size={10} /> Ativo
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical size={14} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="gap-2"
                              onClick={() => {
                                setEditingUser(u);
                                setNewRoleId(u.role_id || "");
                                setIsRoleDialogOpen(true);
                              }}
                              disabled={adminDataUnavailable}
                            >
                              <UserCog size={14} /> Alterar Papel
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="gap-2 text-destructive focus:text-destructive"
                              onClick={() => {
                                if (
                                  confirm(`Deseja realmente remover o acesso de ${u.full_name}?`)
                                ) {
                                  removeAccessMutation.mutate(u.id);
                                }
                              }}
                              disabled={adminDataUnavailable}
                            >
                              <Trash2 size={14} /> Remover Acesso
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="permissoes" className="mt-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">Papéis e Permissões</h3>
                <p className="text-sm text-muted-foreground">
                  Defina o que cada membro pode visualizar e editar.
                </p>
              </div>
              <Button disabled className="gap-2 rounded-md opacity-50 cursor-not-allowed">
                Novo Papel
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rolePermissions.length === 0 && (
                <Card className="md:col-span-2 lg:col-span-3">
                  <CardContent className="pt-6 text-sm text-muted-foreground">
                    Papéis e permissões não foram carregados porque a API administrativa ainda não
                    está disponível.
                  </CardContent>
                </Card>
              )}
              {rolePermissions?.map((role) => (
                <Card key={role.id} className="rounded-md shadow-none transition-colors">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-md flex items-center justify-between">
                      {role.name}
                      <Shield size={16} className="text-primary/40" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {role.role_permissions?.map((rp, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="text-[9px] font-normal lowercase bg-muted/50"
                        >
                          {rp.permissions?.name}
                        </Badge>
                      ))}
                      {(!role.role_permissions || role.role_permissions.length === 0) && (
                        <p className="text-[10px] text-muted-foreground italic">
                          Sem permissões específicas.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-primary/5 border border-primary/10 p-6 flex items-start gap-4">
              <Lock className="text-primary shrink-0 mt-1" size={20} />
              <div>
                <h4 className="font-bold text-sm">Controle de Acesso Granular</h4>
                <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                  A Sofia IA respeita integralmente as permissões definidas aqui. Se um usuário não
                  tem acesso ao módulo Financeiro, a Sofia não lerá dados financeiros para responder
                  a este usuário.
                </p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="planos" className="mt-6">
            <div className="flex flex-col items-center justify-center border border-dashed border-primary/20 bg-card p-12 text-center">
              <AlertCircle size={40} className="text-primary/20 mb-4" />
              <h3 className="text-xl font-bold mb-2">Página de Planos</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Planos, faturas, limites e checkout permanecem indisponíveis até que a API de
                assinatura tenant-scoped seja autorizada e homologada.
              </p>
              <Button asChild className="rounded-md px-8">
                <Link to="/configuracoes/planos">Acessar Detalhes do Plano</Link>
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="provedores" className="mt-6 space-y-4">
            <AdminAiKeyPanel />
            <Card className="rounded-md shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Provedores de inferência
                  <Badge variant="outline" className="text-[10px]">
                    Indisponível
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  O cadastro de provedores oficiais, modelos autorizados, modalidade e teste real é
                  feito pelo gateway do backend. Esta tela não guarda nem exibe chaves de IA:
                  segredos ficam apenas no cofre do servidor.
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Modalidade, modelos permitidos e status por provedor.</li>
                  <li>Resultado do último teste real, com data e versão.</li>
                  <li>Login jurídico separado das credenciais de inferência.</li>
                </ul>
                <p className="font-medium text-foreground">
                  Sem gateway configurado no backend, esta tela não libera nenhuma chamada de IA.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dados" className="mt-6 space-y-4">
            <Card className="rounded-md shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Política de dados e sigilo
                  <Badge variant="outline" className="text-[10px]">
                    Indisponível
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  A política de dados, incluindo segredo de justiça, é definida e aplicada no
                  servidor. Caso sigiloso só usa modelo local ou contrato e região aprovados; sem
                  aprovação, a IA fica desligada.
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    Pseudonimização no gateway com marcadores estáveis por caso, sem reutilização
                    entre casos.
                  </li>
                  <li>
                    Mapa de reidentificação cifrado e separado, restrito ao serviço de minuta.
                  </li>
                  <li>
                    Bloqueio de payload acima do limiar de risco, sem revelar os dados bloqueados.
                  </li>
                </ul>
                <p className="font-medium text-foreground">
                  Pseudonimizado não significa anônimo. Autos completos não são enviados aos
                  modelos.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cotas" className="mt-6 space-y-4">
            <Card className="rounded-md shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Cotas da empresa
                  <Badge variant="outline" className="text-[10px]">
                    Indisponível
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  Cotas de armazenamento, páginas por mês, concorrência e IA por mês, com alerta de
                  80% e confirmação do administrador acima da cota, ainda não são servidas pelo
                  backend.
                </p>
                <p className="font-medium text-foreground">
                  Nenhum limite é aplicado por esta tela.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="auditoria" className="mt-6 space-y-4">
            <Card className="rounded-md shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Auditoria
                  <Badge variant="outline" className="text-[10px]">
                    Indisponível
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  A trilha de auditoria append-only ainda não existe no repositório, então não há
                  eventos para listar aqui.
                </p>
                <p className="font-medium text-foreground">
                  Sem trilha no servidor, nenhuma ação desta tela é registrada como auditável.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mcp" className="mt-6 space-y-4">
            <Card className="rounded-md shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Central MCP
                  <Badge variant="outline" className="text-[10px]">
                    Indisponível
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  A Central MCP já possui interface e contratos operacionais limitados. Novas
                  conexões, escopos e credenciais permanecem bloqueados até autorização
                  tenant-scoped no backend; nenhum segredo é configurado no navegador.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alterar Papel de {editingUser?.full_name}</DialogTitle>
              <DialogDescription>
                Selecione o novo nível de acesso para este usuário.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="new-role">Papel / Cargo</Label>
                <Select value={newRoleId} onValueChange={setNewRoleId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um papel" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles?.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  if (editingUser) {
                    updateRoleMutation.mutate({ userId: editingUser.id, roleId: newRoleId });
                  }
                }}
                disabled={!newRoleId || updateRoleMutation.isPending}
              >
                {updateRoleMutation.isPending ? "Salvando..." : "Confirmar Alteração"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  );
}
