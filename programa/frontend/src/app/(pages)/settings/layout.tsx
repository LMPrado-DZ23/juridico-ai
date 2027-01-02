"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/app/contexts/AuthContext";
import { useOrganizationInvitationCount } from "@/app/hooks/useOrganizationInvitationCount";
import { useMemberDataActions } from "@/app/hooks/useMemberDataActions";
import { useWorkspaceSettingsScope } from "@/app/hooks/useWorkspaceSettingsScope";
import { SettingsShell } from "@/app/components/settings/SettingsShell";
import type { SettingsSectionGroup } from "@/app/components/settings/settingsSections";
import {
    AccountSkeuoIcon,
    ActivitySkeuoIcon,
    AppearanceSkeuoIcon,
    FeaturesSkeuoIcon,
    KeysSkeuoIcon,
    MemorySkeuoIcon,
    ModelsSkeuoIcon,
    PersonalisationSkeuoIcon,
    PrivacySkeuoIcon,
    SecuritySkeuoIcon,
    UsageSkeuoIcon,
} from "@/app/components/shared/SettingsSkeuoIcons";
import {
    ConnectorSkeuoIcon,
    OrganizationSkeuoIcon,
} from "@/app/components/shared/AppSidebarSkeuoIcons";
import { SettingsSearch } from "@/app/components/settings/SettingsSearch";
import { SETTINGS_SEARCH_ENTRIES } from "@/app/lib/settingsSearch";

// The overview follows the product tree. Every linked item below has a real
// page. Tree items without a page remain visible as "Planejado" and have no
// href or action.
const GROUPS: SettingsSectionGroup[] = [
    {
        id: "perfil-conta",
        label: "Perfil/Conta",
        sections: [
            {
                id: "account",
                label: "Conta e perfil",
                description: "Nome, foto, e-mail e plano da sua conta.",
                href: "/settings/account",
                icon: AccountSkeuoIcon,
            },
            {
                id: "appearance",
                label: "Aparência",
                description: "Escolha o tema claro ou escuro.",
                href: "/settings/appearance",
                icon: AppearanceSkeuoIcon,
            },
        ],
    },
    {
        id: "ia-pessoa",
        label: "IA da pessoa",
        sections: [
            {
                id: "personalisation",
                label: "Preferências da Sofia",
                description: "Seu contexto profissional e o jeito das respostas.",
                href: "/settings/personalisation",
                icon: PersonalisationSkeuoIcon,
            },
            {
                id: "memory",
                label: "Memória da Sofia",
                description: "Veja e apague o que a Sofia lembra sobre você.",
                href: "/settings/memory",
                icon: MemorySkeuoIcon,
            },
            {
                id: "models",
                label: "Modelos e preferências",
                description: "Modelos usados para títulos, revisões, memória e auxiliares.",
                href: "/settings/models",
                icon: ModelsSkeuoIcon,
            },
            {
                id: "byok",
                label: "Contas e chaves de IA",
                description: "Suas chaves autorizadas para provedores de modelos.",
                href: "/settings/byok",
                icon: KeysSkeuoIcon,
            },
            {
                id: "usage",
                label: "Uso e gastos de IA",
                description: "Pedidos, tokens e estimativas de uso das chaves.",
                href: "/settings/usage",
                icon: UsageSkeuoIcon,
            },
            {
                id: "features",
                label: "Recursos da Sofia",
                description: "Ações rápidas, busca e detalhes mostrados nas respostas.",
                href: "/settings/features",
                icon: FeaturesSkeuoIcon,
            },
        ],
    },
    {
        id: "integracoes",
        label: "Integrações",
        sections: [
            {
                id: "connectors",
                label: "Central de integrações",
                description: "Fontes de dados e ferramentas autorizadas para este espaço.",
                href: "/settings/connectors",
                icon: ConnectorSkeuoIcon,
            },
        ],
    },
    {
        id: "administracao-seguranca",
        label: "Administração e segurança",
        sections: [
            {
                id: "security",
                label: "Segurança",
                description: "Senha e autenticação de múltiplos fatores.",
                href: "/settings/security",
                icon: SecuritySkeuoIcon,
            },
            {
                id: "organizations",
                label: "Organizações",
                description: "Organizações das quais você participa e convites.",
                href: "/settings/organizations",
                icon: OrganizationSkeuoIcon,
            },
            {
                id: "my-activity",
                label: "Minha atividade",
                description: "Registro das ações feitas por você no programa.",
                href: "/settings/my-activity",
                icon: ActivitySkeuoIcon,
            },
        ],
    },
    {
        id: "dados-copias",
        label: "Dados/Cópias",
        sections: [
            {
                id: "privacy-data",
                label: "Dados e privacidade",
                description: "Exporte seus dados ou faça exclusões em massa.",
                href: "/settings/privacy-data",
                icon: PrivacySkeuoIcon,
            },
            {
                id: "backups",
                label: "Cópias de segurança",
                description: "Cópia automática e restauração guiada.",
                href: "/settings/backups",
                icon: PrivacySkeuoIcon,
            },
        ],
    },
    {
        id: "programas-conectados",
        label: "Programas conectados",
        sections: [
            {
                id: "connected-programs",
                label: "Programas conectados",
                description: "Conectar outros computadores e controlar acessos.",
                href: "/settings/connected-programs",
                icon: ConnectorSkeuoIcon,
            },
        ],
    },
    {
        id: "ajuda-sobre",
        label: "Ajuda/Sobre",
        sections: [
            {
                id: "help",
                label: "Ajuda",
                description: "Orientações e suporte para usar o programa.",
                href: "/settings/help",
                icon: FeaturesSkeuoIcon,
            },
            {
                id: "about",
                label: "Sobre o programa",
                description: "Versão, conferência do instalador, licenças e créditos.",
                href: "/settings/about",
                icon: AccountSkeuoIcon,
            },
        ],
    },
];

// In an organization's workspace these are the organization's, set by its
// owners and admins for everyone working there; a member has nothing to
// change, so they are not listed (useWorkspaceSettingsScope).
const GOVERNED_TAB_IDS = new Set(["features", "models"]);
// An organization's keys are managed only in its own settings, by its owners
// and admins, so API Keys is listed only in Personal; an organization's usage
// is on its own Usage page, so Usage is too.
const PERSONAL_ONLY_TAB_IDS = new Set(["byok", "usage"]);

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isAuthenticated, authLoading } = useAuth();
    const invitationCount = useOrganizationInvitationCount(
        isAuthenticated && !authLoading ? user?.id : undefined,
    );
    // Privacy & Data has nothing to offer a member of an organization whose
    // owners allow neither exports nor bulk deletes, so it is not listed.
    const { canExport, canDelete } = useMemberDataActions();
    const hidePrivacyData = !canExport && !canDelete;
    const scope = useWorkspaceSettingsScope().kind;
    const hideGoverned = scope !== "personal" && scope !== "organization";
    const hidePersonalOnly = scope !== "personal";
    const visibleGroups = useMemo(
        () =>
            GROUPS.map((group) => ({
                ...group,
                sections: group.sections.filter(
                    (section) =>
                        !(hidePrivacyData && section.id === "privacy-data") &&
                        !(hideGoverned && GOVERNED_TAB_IDS.has(section.id)) &&
                        !(
                            hidePersonalOnly &&
                            PERSONAL_ONLY_TAB_IDS.has(section.id)
                        ),
                ),
            })),
        [hideGoverned, hidePersonalOnly, hidePrivacyData],
    );
    // Search only what is listed: an entry on a hidden tab would open a page
    // the person is not offered.
    const searchEntries = useMemo(() => {
        const visibleTabIds = new Set(
            visibleGroups.flatMap((group) =>
                group.sections.map((section) => section.id),
            ),
        );
        return SETTINGS_SEARCH_ENTRIES.filter((entry) =>
            visibleTabIds.has(entry.tabId),
        );
    }, [visibleGroups]);
    const groups = useMemo(
        () =>
            // Which sections a workspace offers is known once its scope is.
            scope === "loading"
                ? null
                : visibleGroups.map((group) => ({
                      ...group,
                      sections: group.sections.map((section) =>
                          section.id === "organizations" && invitationCount > 0
                              ? {
                                    ...section,
                                    badge: (
                                        <InvitationCountBadge
                                            count={invitationCount}
                                        />
                                    ),
                                }
                              : section,
                      ),
                  })),
        [scope, visibleGroups, invitationCount],
    );

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push("/");
        }
    }, [isAuthenticated, authLoading, router]);

    if (authLoading) {
        return (
            <div className="h-dvh flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    // My Activity is linked from Settings but uses the full table-page layout.
    if (pathname === "/settings/my-activity") {
        return children;
    }

    return (
        <SettingsShell
            title="Configurações"
            rootHref="/settings"
            groups={groups}
            search={<SettingsSearch entries={searchEntries} />}
        >
            {children}
        </SettingsShell>
    );
}

function InvitationCountBadge({ count }: { count: number }) {
    return (
        <span className="ml-2 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold tabular-nums text-white">
            {count}{" "}
            <span className="sr-only">
                {count === 1 ? "convite pendente" : "convites pendentes"}
            </span>
        </span>
    );
}
