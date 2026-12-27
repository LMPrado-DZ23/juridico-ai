import { cn } from "../../lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { GlobalProcessSearchResults } from "./GlobalProcessSearchResults";
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Building2,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  Bell,
  Search,
  User as UserIcon,
  LogOut,
  FileSignature,
  LayoutGrid,
  MessageSquare,
  Zap,
  Brain,
  Lock,
  Home,
  Gavel,
  Wallet,
  Calendar,
  Library,
  Loader2,
  ShieldCheck,
  Shield,
  Plug,
} from "lucide-react";
import { useState, useMemo, memo, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useAuth } from "../../hooks/use-auth";
import { useFeatureFlags } from "../../hooks/use-feature-flags";
import { useIsMobile } from "../../hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "../../components/ui/sheet";

import { logoutLegacySession } from "@/services/auth/legacy-logout";
import { rememberLoginDestination } from "@/services/auth/login-destination";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { PermissionGate } from "../auth/PermissionGate";
import { OfflineBanner } from "../feedback/OfflineBanner";
import type { LucideIcon } from "lucide-react";

type MenuItem = {
  title: string;
  icon: LucideIcon;
  path: string;
  permissions?: string[];
  flag?: string;
  keywords?: string[];
};

type MenuGroup = { group: string; items: MenuItem[] };

const LEGACY_FLAG = "modulos_legados";

// Menu do piloto: contencioso cível de consumo / JEC.
// Só entram aqui módulos que já possuem rota e tela no projeto.
const PILOT_MENU: MenuGroup[] = [
  {
    group: "Operação",
    items: [
      {
        title: "Visão geral",
        icon: LayoutDashboard,
        path: "/dashboard",
        permissions: ["dashboard.view", "process.view"],
        keywords: ["visao", "inicio", "painel"],
      },
      {
        title: "Processos",
        icon: Gavel,
        path: "/processos",
        permissions: ["process.view"],
        keywords: ["processo", "autos", "cnj"],
      },
      {
        title: "Notificações",
        icon: Bell,
        path: "/notificacoes",
        keywords: ["notificacao", "aviso", "alerta"],
      },
      {
        title: "Agenda",
        icon: Calendar,
        path: "/agenda",
        permissions: ["agenda.view", "process.view"],
        keywords: ["agenda", "prazo", "compromisso"],
      },
    ],
  },
  {
    group: "Análise",
    items: [
      {
        title: "Pesquisa jurídica",
        icon: Search,
        path: "/jurisprudencia",
        permissions: ["jurisprudence.view", "ai.view"],
        keywords: ["juris", "precedent", "pesquisa", "tribunal"],
      },
      {
        title: "Biblioteca jurídica",
        icon: Library,
        path: "/biblioteca-juridica",
        permissions: ["knowledge.view", "jurisprudence.view"],
        keywords: ["biblioteca", "legisla", "sumula"],
      },
      {
        title: "Sofia IA",
        icon: Brain,
        path: "/ia",
        permissions: ["ai.view"],
        keywords: ["sofia", "ia", "agente"],
      },
      {
        title: "Debate multi-IA",
        icon: MessageSquare,
        path: "/debate",
        permissions: ["process.view"],
        keywords: ["debate", "tese", "critico", "defesa", "auditor"],
      },
    ],
  },
  {
    group: "Produção",
    items: [
      {
        title: "Documentos",
        icon: FolderOpen,
        path: "/documentos",
        permissions: ["document.view"],
        keywords: ["documento", "arquivo", "upload", "ocr"],
      },
      {
        title: "Peças jurídicas",
        icon: FileText,
        path: "/pecas-juridicas",
        permissions: ["draft.view", "document.view"],
        keywords: ["peca", "minuta", "peticao", "rascunho"],
      },
      {
        title: "Aprovações",
        icon: ShieldCheck,
        path: "/aprovacoes",
        permissions: ["draft.view"],
        keywords: ["aprovacao", "fila", "revisor", "alcada"],
      },
    ],
  },
  {
    group: "Administração",
    items: [
      {
        title: "Configurações e custos",
        icon: Settings,
        path: "/configuracoes",
        permissions: ["settings.view"],
        keywords: ["config", "custo", "cota", "provedor"],
      },
      {
        title: "Relatórios",
        icon: BarChart3,
        path: "/relatorios",
        permissions: ["report.view"],
        keywords: ["relatorio", "indicador"],
      },
      {
        title: "Minha empresa",
        icon: Building2,
        path: "/minha-empresa",
        permissions: ["settings.view"],
        keywords: ["empresa", "escritorio"],
      },
      {
        title: "Auditoria",
        icon: Shield,
        path: "/auditoria",
        permissions: ["settings.view"],
        keywords: ["auditoria", "trilha", "privacidade", "titular"],
      },
      {
        title: "Central MCP",
        icon: Plug,
        path: "/configuracoes/mcp",
        permissions: ["settings.view"],
        keywords: ["mcp", "agente", "conexao", "claude", "codex"],
      },
    ],
  },
];

// Rotas preservadas e fora do menu principal enquanto a feature flag não estiver ligada.
const LEGACY_MENU: MenuGroup[] = [
  {
    group: "Módulos preservados",
    items: [
      {
        title: "Clientes (CRM)",
        icon: UserIcon,
        path: "/crm",
        permissions: ["crm.view"],
        flag: LEGACY_FLAG,
        keywords: ["cliente", "crm"],
      },
      {
        title: "Contratos",
        icon: FileText,
        path: "/contratos",
        permissions: ["contract.view"],
        flag: LEGACY_FLAG,
        keywords: ["contrato"],
      },
      {
        title: "Assinaturas",
        icon: FileSignature,
        path: "/assinaturas",
        permissions: ["contract.view"],
        flag: LEGACY_FLAG,
        keywords: ["assinatura"],
      },
      {
        title: "Financeiro",
        icon: Wallet,
        path: "/financeiro",
        permissions: ["finance.view"],
        flag: LEGACY_FLAG,
        keywords: ["financeiro", "pagamento"],
      },
      {
        title: "Imobiliário",
        icon: Home,
        path: "/imobiliaria",
        permissions: ["contract.view"],
        flag: LEGACY_FLAG,
        keywords: ["imobil"],
      },
      {
        title: "Marketplace",
        icon: LayoutGrid,
        path: "/marketplace",
        permissions: ["marketplace.view"],
        flag: LEGACY_FLAG,
        keywords: ["marketplace"],
      },
      {
        title: "WhatsApp",
        icon: MessageSquare,
        path: "/whatsapp",
        permissions: ["whatsapp.view"],
        flag: LEGACY_FLAG,
        keywords: ["whatsapp", "mensagem"],
      },
      {
        title: "Workflow",
        icon: Zap,
        path: "/workflow",
        permissions: ["workflow.view"],
        flag: LEGACY_FLAG,
        keywords: ["workflow", "automacao"],
      },
      {
        title: "BI",
        icon: BarChart3,
        path: "/bi",
        permissions: ["report.view"],
        flag: LEGACY_FLAG,
        keywords: ["bi", "dashboard"],
      },
      {
        title: "OCR",
        icon: FolderOpen,
        path: "/ocr",
        permissions: ["document.view"],
        flag: LEGACY_FLAG,
        keywords: ["ocr"],
      },
    ],
  },
];

const PORTAL_MENU: MenuGroup[] = [
  {
    group: "Portal do cliente",
    items: [
      { title: "Início", icon: LayoutDashboard, path: "/portal-cliente" },
      { title: "Meus processos", icon: Gavel, path: "/portal-cliente/processos" },
      { title: "Documentos", icon: FolderOpen, path: "/portal-cliente/documentos" },
      { title: "Contratos", icon: FileText, path: "/portal-cliente/contratos" },
      { title: "Solicitações", icon: MessageSquare, path: "/portal-cliente/solicitacoes" },
      { title: "Financeiro", icon: Wallet, path: "/portal-cliente/financeiro" },
      { title: "Notificações", icon: Bell, path: "/portal-cliente/notificacoes" },
    ],
  },
];

const getMenuGroups = (
  role: string | undefined,
  flags: Record<string, boolean> | undefined,
): MenuGroup[] => {
  if (role === "CLIENTE_PORTAL") return PORTAL_MENU;

  const groups = [...PILOT_MENU];

  // Falha fechada: flag ausente, com erro ou ainda carregando mantém os módulos legados fora do menu.
  const legacyEnabled = !!flags?.[LEGACY_FLAG];
  if (legacyEnabled) {
    for (const group of LEGACY_MENU) {
      groups.push({
        group: group.group,
        items: group.items.filter((item) => !item.flag || !!flags?.[item.flag]),
      });
    }
  }

  return groups;
};

export const SidebarLayout = memo(({ children }: { children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const restoreSidebarFocus = useRef(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandOwner, setCommandOwner] = useState<string | null>(null);
  const commandOrigin = useRef<HTMLElement | null>(null);
  const { user, profile, isAuthenticated, permissions, loading, isAdmin, hasProfileError } =
    useAuth();
  const identityKey = JSON.stringify([
    isAuthenticated,
    loading,
    hasProfileError,
    user?.id,
    profile?.id,
    profile?.company_id,
  ]);
  const currentCommand =
    isAuthenticated && !loading && !hasProfileError && commandOwner === identityKey;
  const currentSearch = currentCommand ? searchQuery : "";
  const { data: flags } = useFeatureFlags();
  const queryClient = useQueryClient();

  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();

  const roleName = profile?.role?.name ?? undefined;
  const isPortal = roleName === "CLIENTE_PORTAL";

  const menuGroups = useMemo(() => getMenuGroups(roleName, flags), [roleName, flags]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, isMobile]);

  useEffect(() => {
    if (!restoreSidebarFocus.current) return;
    restoreSidebarFocus.current = false;
    if (!isMobile) sidebarToggleRef.current?.focus();
  }, [collapsed, isMobile]);

  const toggleSidebar = (next: boolean) => {
    restoreSidebarFocus.current = true;
    setCollapsed(next);
  };

  useEffect(() => {
    setCommandOpen(false);
    setCommandOwner(null);
    setSearchQuery("");
  }, [identityKey]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const openCommands = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (document.activeElement instanceof HTMLElement && !commandOpen)
          commandOrigin.current = document.activeElement;
        setCommandOwner(identityKey);
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", openCommands);
    return () => window.removeEventListener("keydown", openCommands);
  }, [isAuthenticated, commandOpen, identityKey]);

  const commandTargets = menuGroups
    .flatMap((group) => group.items)
    .filter(
      (item) =>
        (!item.permissions?.length ||
          isAdmin ||
          item.permissions.some((permission) => permissions.includes(permission))) &&
        [item.title, ...(item.keywords ?? [])].some((term) =>
          term
            .toLocaleLowerCase("pt-BR")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
              currentSearch
                .trim()
                .toLocaleLowerCase("pt-BR")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, ""),
            ),
        ),
    );

  const openTarget = (path: string) => {
    setCommandOpen(false);
    setSearchQuery("");
    void navigate({ to: path as never });
  };

  const handleLogout = async () => {
    const revoked = await logoutLegacySession();
    queryClient.clear();
    if (revoked) {
      void navigate({ to: "/", replace: true });
    } else {
      void navigate({ to: "/auth/login", search: { saida: "local" }, replace: true });
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background" role="status">
        Carregando área segura…
      </main>
    );
  }

  if (isAuthenticated && (hasProfileError || !profile)) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="space-y-4 text-center">
          <h1 className="text-xl font-semibold">Perfil indisponível</h1>
          <p>Não foi possível confirmar as permissões desta sessão.</p>
          <Button onClick={() => void handleLogout()}>Sair da sessão</Button>
        </div>
      </main>
    );
  }

  const noPermissions = !loading && !isAdmin && permissions.length === 0;

  if (!loading && !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md space-y-4 rounded-md border bg-card p-8 text-center shadow-none">
          <img
            src="/dz23-brand-mark.svg"
            alt="DZ23 Jurídico.IA"
            className="mx-auto h-14 w-auto object-contain"
          />
          <h1 className="text-xl font-semibold text-foreground">Sessão necessária</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Entre com uma identidade autorizada para acessar a aplicação jurídica.
          </p>
          <Button asChild className="w-full">
            <Link to="/auth/login" onClick={() => rememberLoginDestination(location.pathname)}>
              Ir para o login
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  // Render directly so state changes preserve the existing navigation DOM and focus.
  const renderSidebarContent = (isMobileView = false) => (
    <div className={cn("flex flex-col h-full", !isMobileView && (collapsed ? "w-16" : "w-64"))}>
      <div className="flex h-16 items-center justify-between px-4 border-b shrink-0">
        <div className="flex items-center gap-2">
          {collapsed && !isMobileView ? (
            <img
              src="/dz23-brand-mark.svg"
              alt="DZ23 Jurídico.IA"
              className="h-9 w-8 object-contain dark:brightness-0 dark:invert"
            />
          ) : (
            <>
              <img
                src="/dz23-brand.svg"
                alt="DZ23 Jurídico.IA"
                className="h-12 w-auto max-w-[200px] object-contain object-left dark:hidden"
              />
              <img
                src="/dz23-brand-dark.svg"
                alt="DZ23 Jurídico.IA"
                className="hidden h-12 w-auto max-w-[200px] object-contain object-left dark:block"
              />
            </>
          )}
          {(!collapsed || isMobileView) && <span className="sr-only">Contencioso cível · JEC</span>}
        </div>
        {!isMobileView && !collapsed && (
          <Button
            ref={sidebarToggleRef}
            variant="ghost"
            size="icon"
            onClick={() => toggleSidebar(true)}
            className="h-8 w-8 focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Recolher menu lateral"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
        )}
      </div>

      <nav
        className="flex-1 overflow-y-auto py-4 px-2 space-y-1 custom-scrollbar"
        aria-label="Menu principal"
        aria-busy={loading}
      >
        {loading && (
          <div
            className="flex items-center gap-2 px-3 py-4 text-xs text-muted-foreground"
            role="status"
          >
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            Carregando permissões…
          </div>
        )}

        {noPermissions && (
          <div className="px-3 py-4 text-xs text-muted-foreground" role="status">
            Nenhuma permissão atribuída a este usuário. Solicite ao administrador da empresa.
          </div>
        )}

        {menuGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            {(!collapsed || isMobileView) && (
              <div className="px-3 pt-4 pb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {group.group}
                </span>
              </div>
            )}
            {group.items.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path !== "/" && location.pathname.startsWith(`${item.path}/`));

              const content = (
                <Link
                  key={item.title}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={item.title}
                  onClick={() => {
                    if (isMobileView) setMobileOpen(false);
                  }}
                  title={collapsed && !isMobileView ? item.title : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all hover:bg-accent group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isActive
                      ? "bg-accent text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground",
                    collapsed && !isMobileView ? "justify-center" : "",
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground",
                    )}
                    aria-hidden="true"
                  />
                  {(!collapsed || isMobileView) && <span className="truncate">{item.title}</span>}
                </Link>
              );

              if (!item.permissions || item.permissions.length === 0) return content;

              return (
                <PermissionGate key={item.title} permission={item.permissions}>
                  {content}
                </PermissionGate>
              );
            })}
          </div>
        ))}
      </nav>

      {(!collapsed || isMobileView) && isAuthenticated && profile?.id && (
        <div className="p-4 border-t bg-muted/10">
          <div className="flex items-center gap-3 mb-4">
            <Link
              to="/perfil"
              className="h-9 w-9 rounded-full overflow-hidden border border-primary/20 hover:opacity-80 transition-opacity shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Abrir meu perfil"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {profile?.full_name?.substring(0, 2).toUpperCase() || "?"}
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link to="/perfil" className="block group">
                <p className="text-sm font-semibold truncate text-foreground group-hover:text-primary transition-colors">
                  {profile?.full_name || "Usuário"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {profile?.email || roleName || ""}
                </p>
              </Link>
              <Link to="/perfil" className="text-[10px] text-primary hover:underline mt-1 block">
                Ver perfil
              </Link>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 border-muted-foreground/20 hover:bg-accent focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Settings className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Minha conta
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel>Gestão de acesso</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/perfil" })}>
                <UserIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                Meu perfil
              </DropdownMenuItem>
              {!isPortal && (
                <DropdownMenuItem onClick={() => navigate({ to: "/minha-empresa" })}>
                  <Building2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Minha empresa
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate({ to: "/configuracoes/planos" })}>
                <Zap className="mr-2 h-4 w-4" aria-hidden="true" />
                Plano atual
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {collapsed && !isMobileView && (
        <div className="p-4 border-t flex justify-center">
          <Button
            ref={sidebarToggleRef}
            variant="ghost"
            size="icon"
            onClick={() => toggleSidebar(false)}
            className="h-8 w-8 focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Expandir menu lateral"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Pular para o conteúdo principal
      </a>
      {!isMobile && (
        <aside
          className={cn(
            "border-r bg-card transition-[width] duration-300 motion-reduce:transition-none z-20 shrink-0",
            collapsed ? "w-16" : "w-64",
          )}
        >
          {renderSidebarContent()}
        </aside>
      )}

      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full">
        <OfflineBanner />

        <header className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 border-b bg-card px-4 py-2 md:h-16 md:px-6 shrink-0 z-10">
          <div className="flex items-center gap-4">
            {isMobile && (
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Abrir menu de navegação">
                    <Menu size={20} aria-hidden="true" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72">
                  <SheetTitle className="sr-only">{"Menu de navega\u00e7\u00e3o"}</SheetTitle>
                  <SheetDescription className="sr-only">
                    {"Acesse os m\u00f3dulos dispon\u00edveis da aplica\u00e7\u00e3o."}
                  </SheetDescription>
                  {renderSidebarContent(true)}
                </SheetContent>
              </Sheet>
            )}
          </div>
          <button
            type="button"
            onClick={(event) => {
              commandOrigin.current = event.currentTarget;
              setCommandOwner(identityKey);
              setCommandOpen(true);
            }}
            className="relative col-span-3 row-start-2 w-full text-left md:col-span-1 md:row-start-1 md:max-w-md"
          >
            <Search
              className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="flex min-h-11 items-center justify-between rounded-md border bg-muted/50 pl-10 pr-3 text-sm text-muted-foreground">
              Buscar páginas e processos{" "}
              <kbd className="hidden text-xs md:inline">Ctrl / Cmd + K</kbd>
            </span>
          </button>
          <Dialog
            open={commandOpen && currentCommand}
            onOpenChange={(open) => {
              setCommandOpen(open);
              if (!open) setSearchQuery("");
            }}
          >
            <DialogContent
              className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto"
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                const origin = commandOrigin.current;
                if (origin?.isConnected) origin.focus();
              }}
            >
              <DialogHeader>
                <DialogTitle>Busca global</DialogTitle>
                <DialogDescription>
                  Acesse páginas e procure processos disponíveis para sua conta.
                </DialogDescription>
              </DialogHeader>
              <input
                autoFocus
                type="search"
                aria-label="Buscar páginas e processos"
                maxLength={120}
                value={currentSearch}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="min-h-11 rounded-md border bg-background px-3"
              />
              <div className="space-y-1">
                <h3 className="px-3 text-sm font-semibold">Páginas</h3>
                {commandTargets.length === 0 && <p role="status">Nenhuma página encontrada.</p>}
                {commandTargets.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => openTarget(item.path)}
                    className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left hover:bg-muted focus-visible:bg-muted"
                  >
                    <item.icon size={18} aria-hidden="true" />
                    {item.title}
                  </button>
                ))}
              </div>
              {commandOpen &&
                currentCommand &&
                isAuthenticated &&
                !isPortal &&
                (isAdmin || permissions.includes("process.view")) && (
                  <GlobalProcessSearchResults
                    key={identityKey}
                    query={currentSearch}
                    onSelect={(id) => {
                      setCommandOpen(false);
                      setSearchQuery("");
                      void navigate({ to: "/processos/$processId", params: { processId: id } });
                    }}
                  />
                )}
            </DialogContent>
          </Dialog>

          <div className="col-start-3 row-start-1 flex items-center gap-2">
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notificações"
                onClick={() =>
                  navigate({
                    to: (isPortal ? "/portal-cliente/notificacoes" : "/notificacoes") as never,
                  })
                }
              >
                <Bell size={20} aria-hidden="true" />
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                  aria-label="Menu da conta"
                >
                  <div className="h-8 w-8 rounded-full overflow-hidden border">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile?.full_name || ""}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {profile?.full_name?.substring(0, 2).toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{profile?.full_name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{profile?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate({ to: "/perfil" })}>
                  <UserIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  Meu perfil
                </DropdownMenuItem>
                {!isPortal && (
                  <DropdownMenuItem onClick={() => navigate({ to: "/minha-empresa" })}>
                    <Building2 className="mr-2 h-4 w-4" aria-hidden="true" />
                    Minha empresa
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate({ to: "/perfil" })}>
                  <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
                  Segurança
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate({ to: "/configuracoes/planos" })}>
                  <Zap className="mr-2 h-4 w-4" aria-hidden="true" />
                  Plano e assinatura
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <PermissionGate permission="settings.view">
                  <DropdownMenuItem onClick={() => navigate({ to: "/configuracoes" })}>
                    <Settings className="mr-2 h-4 w-4" aria-hidden="true" />
                    Configurações
                  </DropdownMenuItem>
                </PermissionGate>
                <DropdownMenuItem
                  onClick={() => (window.location.href = "mailto:suporte@dz23juridico.com.br")}
                >
                  <MessageSquare className="mr-2 h-4 w-4" aria-hidden="true" />
                  Suporte
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main
          id="conteudo-principal"
          tabIndex={0}
          className="flex-1 overflow-y-auto p-4 md:p-8 bg-muted/10 custom-scrollbar outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-2px]"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        {isMobile && isAuthenticated && !isPortal && (
          <nav
            aria-label="Navegação principal no celular"
            className="grid shrink-0 grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)]"
          >
            {(
              [
                ["/processos", "Casos", Gavel],
                ["/aprovacoes", "Aprovações", ShieldCheck],
                ["/notificacoes", "Avisos", Bell],
                ["/perfil", "Perfil", UserIcon],
              ] as const
            )
              .filter(([path]) =>
                path === "/processos"
                  ? isAdmin || permissions.includes("process.view")
                  : path === "/aprovacoes"
                    ? isAdmin || permissions.includes("draft.view")
                    : true,
              )
              .map(([path, label, Icon]) => (
                <Link
                  key={path}
                  to={path}
                  aria-current={
                    location.pathname === path || location.pathname.startsWith(path + "/")
                      ? "page"
                      : undefined
                  }
                  className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-muted-foreground aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                >
                  <Icon size={20} aria-hidden="true" />
                  {label}
                </Link>
              ))}
          </nav>
        )}
      </div>
    </div>
  );
});

SidebarLayout.displayName = "SidebarLayout";
