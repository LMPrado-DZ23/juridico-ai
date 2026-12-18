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
  AlertCircle
} from "lucide-react";
import { PermissionGate } from "../../components/auth/PermissionGate";
import { useAuth } from "../../hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../integrations/supabase/client";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "../../components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "../../components/ui/dropdown-menu";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "../../components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute('/configuracoes/')({
  component: SettingsPage,
});

function SettingsPage() {
  const { profile, loading } = useAuth();
  const queryClient = useQueryClient();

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
  const [inviteEmail, setInviteEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  
  const [editingUser, setEditingUser] = useState<any>(null);
  const [newRoleId, setNewRoleId] = useState("");
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  // Queries
  const { data: usage } = useQuery({
    queryKey: ['subscription-usage', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return null;
      const { data, error } = await supabase
        .from('subscription_usage_stats')
        .select('*')
        .eq('company_id', profile.company_id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  const { data: users } = useQuery({
    queryKey: ['users-list', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return [];
      const { data, error } = await supabase
        .from('users')
        .select('*, role:roles(id, name)')
        .eq('company_id', profile.company_id)
        .is('deleted_at', null);
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  const { data: roles } = useQuery({
    queryKey: ['roles-list', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return [];
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .eq('company_id', profile.company_id);
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  const { data: rolePermissions } = useQuery({
    queryKey: ['role-permissions', profile?.company_id],
    queryFn: async () => {
      if (!profile?.company_id) return [];
      const { data, error } = await supabase
        .from('roles')
        .select('*, role_permissions(permissions(name))')
        .eq('company_id', profile.company_id);
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.company_id
  });

  // Mutations
  const inviteMutation = useMutation({
    mutationFn: async ({ email, roleId }: { email: string, roleId: string }) => {
      if (!profile?.company_id) throw new Error("Empresa não identificada");
      const { error } = await supabase
        .from('user_invites')
        .insert({
          company_id: profile.company_id,
          email,
          role_id: roleId,
          invited_by: profile.id,
          token: crypto.randomUUID(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending'
        });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`Convite enviado para ${inviteEmail}. O usuário receberá um e-mail com instruções.`);
      setIsInviteDialogOpen(false);
      setInviteEmail("");
      setSelectedRole("");
    },
    onError: (error) => {
      toast.error("Erro ao enviar convite: " + error.message);
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, roleId }: { userId: string, roleId: string }) => {
      const { error } = await supabase
        .from('users')
        .update({ role_id: roleId } as any)
        .eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users-list'] });
      toast.success("Papel do usuário atualizado!");
      setIsRoleDialogOpen(false);
      setEditingUser(null);
      setNewRoleId("");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar papel: " + error.message);
    }
  });

  const removeAccessMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (userId === profile.id) throw new Error("Você não pode remover seu próprio acesso.");
      const { error } = await supabase
        .from('users')
        .update({ deleted_at: new Date().toISOString() } as any)
        .eq('id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users-list'] });
      toast.success("Acesso removido com sucesso.");
    },
    onError: (error: any) => {
      toast.error("Erro ao remover acesso: " + error.message);
    }
  });

  const currentUsers = usage?.current_users || 0;
  const maxUsers = usage?.max_users || 1;
  const isLimitReached = currentUsers >= maxUsers;

  return (
    <PermissionGate permission="settings.view">
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
            <p className="text-muted-foreground">Gerencie as preferências e configurações do seu sistema.</p>
          </div>
        </div>

        <Tabs defaultValue="usuarios" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 h-auto gap-1 bg-muted/50">
            <TabsTrigger value="usuarios" className="flex items-center gap-2">
              <UsersIcon size={16} /> Usuários
            </TabsTrigger>
            <TabsTrigger value="permissoes" className="flex items-center gap-2">
              <Shield size={16} /> Permissões
            </TabsTrigger>
            <TabsTrigger value="planos" className="flex items-center gap-2">
              <CreditCard size={16} /> Planos
            </TabsTrigger>
            <TabsTrigger value="provedores" className="flex items-center gap-2">
              Provedores
            </TabsTrigger>
            <TabsTrigger value="dados" className="flex items-center gap-2">
              Política de dados
            </TabsTrigger>
            <TabsTrigger value="cotas" className="flex items-center gap-2">
              Cotas
            </TabsTrigger>
            <TabsTrigger value="auditoria" className="flex items-center gap-2">
              Auditoria
            </TabsTrigger>
            <TabsTrigger value="mcp" className="flex items-center gap-2">
              MCP
            </TabsTrigger>
          </TabsList>

          <TabsContent value="usuarios" className="mt-6 space-y-6">
            <Card className="border-none shadow-sm bg-card overflow-hidden">
              <CardHeader className="pb-2 bg-muted/20">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Utilização de Seats
                  {isLimitReached && (
                    <Badge variant="destructive" className="text-[10px] animate-pulse">
                      Limite atingido
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{currentUsers} de {maxUsers} usuários utilizados</span>
                    <span>{Math.round((currentUsers / maxUsers) * 100)}%</span>
                  </div>
                  <Progress value={(currentUsers / maxUsers) * 100} className="h-1.5" />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Gestão de Equipe</h3>
              <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    className="gap-2 rounded-full" 
                    disabled={isLimitReached}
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
                      Envie um convite por e-mail para um novo membro se juntar à sua equipe.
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
                            <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>Cancelar</Button>
                    <Button 
                      onClick={() => inviteMutation.mutate({ email: inviteEmail, roleId: selectedRole })}
                      disabled={!inviteEmail || !selectedRole || inviteMutation.isPending}
                    >
                      {inviteMutation.isPending ? "Enviando..." : "Enviar Convite"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="border-none shadow-sm">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[80px]">Membro</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Papel</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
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
                          <span className="text-sm font-medium truncate max-w-[150px]">{u.full_name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal capitalize border-muted-foreground/20">
                          {u.role?.name || "Sem papel"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200 gap-1 font-medium">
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
                            >
                              <UserCog size={14} /> Alterar Papel
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="gap-2 text-destructive focus:text-destructive"
                              onClick={() => {
                                if (confirm(`Deseja realmente remover o acesso de ${u.full_name}?`)) {
                                  removeAccessMutation.mutate(u.id);
                                }
                              }}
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
                <p className="text-sm text-muted-foreground">Defina o que cada membro pode visualizar e editar.</p>
              </div>
              <Button disabled className="gap-2 rounded-full opacity-50 cursor-not-allowed">
                Novo Papel
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rolePermissions?.map((role) => (
                <Card key={role.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-md flex items-center justify-between">
                      {role.name}
                      <Shield size={16} className="text-primary/40" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {role.role_permissions?.map((rp: any, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[9px] font-normal lowercase bg-muted/50">
                          {rp.permissions?.name}
                        </Badge>
                      ))}
                      {(!role.role_permissions || role.role_permissions.length === 0) && (
                        <p className="text-[10px] text-muted-foreground italic">Sem permissões específicas.</p>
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
                  A Sofia IA respeita integralmente as permissões definidas aqui. Se um usuário não tem acesso ao módulo Financeiro, a Sofia não lerá dados financeiros para responder a este usuário.
                </p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="planos" className="mt-6">
            <div className="flex flex-col items-center justify-center p-12 text-center bg-card rounded-2xl border border-dashed border-primary/20">
              <AlertCircle size={40} className="text-primary/20 mb-4" />
              <h3 className="text-xl font-bold mb-2">Página de Planos</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Gerencie sua assinatura, visualize faturas e faça upgrade para liberar mais seats e recursos de IA.
              </p>
              <Button asChild className="rounded-full px-8">
                <Link to="/configuracoes/planos">Acessar Detalhes do Plano</Link>
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="provedores" className="mt-6 space-y-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Provedores de inferência
                  <Badge variant="outline" className="text-[10px]">Indisponível</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  O cadastro de provedores oficiais, modelos autorizados, modalidade e teste real é feito pelo
                  gateway do backend. Esta tela não guarda nem exibe chaves de IA: segredos ficam apenas no cofre
                  do servidor.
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
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Política de dados e sigilo
                  <Badge variant="outline" className="text-[10px]">Indisponível</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  A política de dados, incluindo segredo de justiça, é definida e aplicada no servidor. Caso
                  sigiloso só usa modelo local ou contrato e região aprovados; sem aprovação, a IA fica desligada.
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Pseudonimização no gateway com marcadores estáveis por caso, sem reutilização entre casos.</li>
                  <li>Mapa de reidentificação cifrado e separado, restrito ao serviço de minuta.</li>
                  <li>Bloqueio de payload acima do limiar de risco, sem revelar os dados bloqueados.</li>
                </ul>
                <p className="font-medium text-foreground">
                  Pseudonimizado não significa anônimo. Autos completos não são enviados aos modelos.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cotas" className="mt-6 space-y-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Cotas da empresa
                  <Badge variant="outline" className="text-[10px]">Indisponível</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  Cotas de armazenamento, páginas por mês, concorrência e IA por mês, com alerta de 80% e
                  confirmação do administrador acima da cota, ainda não são servidas pelo backend.
                </p>
                <p className="font-medium text-foreground">
                  Nenhum limite é aplicado por esta tela.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="auditoria" className="mt-6 space-y-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Auditoria
                  <Badge variant="outline" className="text-[10px]">Indisponível</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  A trilha de auditoria append-only ainda não existe no repositório, então não há eventos para
                  listar aqui.
                </p>
                <p className="font-medium text-foreground">
                  Sem trilha no servidor, nenhuma ação desta tela é registrada como auditável.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="mcp" className="mt-6 space-y-4">
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Central MCP
                  <Badge variant="outline" className="text-[10px]">Indisponível</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <p>
                  Não há servidor MCP no projeto. Conexões, escopos autorizados e credenciais de ferramenta
                  serão configurados no backend, nunca no navegador.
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
                      <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>Cancelar</Button>
              <Button 
                onClick={() => updateRoleMutation.mutate({ userId: editingUser.id, roleId: newRoleId })}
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
