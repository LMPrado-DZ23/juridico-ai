"use client";

import {
    AlertTriangle,
    CheckCircle2,
    DatabaseBackup,
    Info,
    Link2,
    LockKeyhole,
    WifiOff,
} from "lucide-react";
import { GlassCardUI } from "@mike/ui";
import { EmptyState } from "@/app/components/ui/empty-state";
import { SettingsHeading } from "@/app/components/settings/SettingsHeading";
import { SettingsLabel, SettingsDescription } from "@/app/components/settings/SettingsText";
import { SettingsRow } from "@/app/components/settings/SettingsRow";

function BlockedAction({
    label,
    reason,
}: {
    label: string;
    reason: string;
}) {
    return (
        <div
            className="rounded-lg border border-amber-200 bg-amber-50 p-4"
            data-state="blocked"
        >
            <div className="flex gap-3">
                <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <div className="min-w-0 space-y-2">
                    <p className="text-sm font-medium text-amber-950">Ação bloqueada</p>
                    <p className="text-sm leading-6 text-amber-900">{reason}</p>
                    <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="rounded-md border border-amber-300 bg-white px-3 py-2 text-sm font-medium text-amber-900 opacity-60"
                    >
                        {label}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function BackupSettingsPage() {
    return (
        <section className="space-y-5" data-page="backup-settings" data-testid="backup-settings">
            <div>
                <SettingsHeading id="backup-settings-heading">Cópia de segurança</SettingsHeading>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Proteja os dados guardados neste computador e confira a cópia antes de restaurar.
                </p>
            </div>
            <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4" data-state="unavailable" role="status">
                <DatabaseBackup className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
                <div>
                    <p className="text-sm font-medium text-slate-900">Cópias locais ainda não estão conectadas</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                        Esta tela está pronta, mas o contrato de armazenamento e restauração ainda não existe neste programa.
                    </p>
                </div>
            </div>
            <GlassCardUI>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Onde e quando</SettingsLabel>
                        <SettingsDescription>O destino, a frequência e o último resultado aparecerão aqui quando o serviço local estiver disponível.</SettingsDescription>
                    </div>
                    <span className="text-sm text-gray-500">Não configurado</span>
                </SettingsRow>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Última conferência</SettingsLabel>
                        <SettingsDescription>Nenhuma cópia foi conferida neste computador.</SettingsDescription>
                    </div>
                    <span className="text-sm text-gray-500">—</span>
                </SettingsRow>
            </GlassCardUI>
            <BlockedAction
                label="Criar cópia agora"
                reason="A criação da cópia exige o contrato de armazenamento local, retenção e trilha de conferência. Nenhum arquivo será escrito enquanto esse contrato não estiver disponível."
            />
            <GlassCardUI>
                <SettingsHeading id="backup-history-heading">Cópias guardadas</SettingsHeading>
                <div className="mt-4 border-t border-gray-100 pt-4" data-state="empty">
                    <EmptyState
                        icon={<DatabaseBackup />}
                        title="Nenhuma cópia registrada"
                        description="Quando houver uma cópia conferida, ela aparecerá aqui com destino, data, tamanho e resultado."
                    />
                </div>
            </GlassCardUI>
        </section>
    );
}

export function ConnectedProgramsSettingsPage() {
    return (
        <section className="space-y-5" data-page="connected-programs-settings" data-testid="connected-programs-settings">
            <div>
                <SettingsHeading id="connected-programs-heading">Programas conectados</SettingsHeading>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Controle quais outros programas poderiam acessar seus casos e por quanto tempo.
                </p>
            </div>
            <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4" data-state="unavailable" data-capability="programas-conectados" role="status">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                    <p className="text-sm font-medium text-amber-950">Conexões ainda não estão disponíveis</p>
                    <p className="mt-1 text-sm leading-6 text-amber-900">
                        O programa para Windows não oferece conexão entre computadores nesta etapa. Cada pessoa deve usar seu próprio cadastro.
                    </p>
                    <p className="mt-2 text-xs font-medium text-amber-900">Capability pendente: programas conectados (RQ-85, G-LOCAL-2).</p>
                </div>
            </div>
            <BlockedAction
                label="Conectar outro programa"
                reason="O fluxo de convite, expiração do código, escopo por caso e retirada de acesso depende de um contrato de conexão que ainda não foi implementado."
            />
            <GlassCardUI>
                <SettingsHeading id="connected-programs-access-heading">Quem tem acesso agora</SettingsHeading>
                <div className="mt-4 border-t border-gray-100 pt-4" data-state="empty">
                    <EmptyState
                        icon={<Link2 />}
                        title="Nenhum programa conectado"
                        description="Não há conexões ativas, e nenhum acesso foi concedido por esta tela."
                    />
                </div>
            </GlassCardUI>
            <p className="flex items-start gap-2 text-xs leading-5 text-gray-500">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Nada é enviado ou gravado em outro computador por esta tela.
            </p>
        </section>
    );
}

export function AboutSettingsPage() {
    return (
        <section className="space-y-5" data-page="about-settings" data-testid="about-settings">
            <div>
                <SettingsHeading id="about-heading">Sobre o programa</SettingsHeading>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Informações do programa, licenças e formas seguras de avisar uma falha.
                </p>
            </div>
            <GlassCardUI>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Este programa</SettingsLabel>
                        <SettingsDescription>DZ23 Jurídico.IA para Windows.</SettingsDescription>
                    </div>
                    <span className="text-sm text-gray-500">Versão não informada neste ambiente</span>
                </SettingsRow>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Ativação</SettingsLabel>
                        <SettingsDescription>O estado da ativação será exibido quando o contrato local de ativação estiver disponível.</SettingsDescription>
                    </div>
                    <span className="text-sm text-gray-500">Não verificado</span>
                </SettingsRow>
            </GlassCardUI>
            <GlassCardUI>
                <SettingsHeading id="about-integrity-heading">Conferência e licença</SettingsHeading>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Conferir o instalador</SettingsLabel>
                        <SettingsDescription>Compara os arquivos instalados com uma publicação oficial do projeto.</SettingsDescription>
                    </div>
                    <button type="button" disabled aria-disabled="true" className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-500 opacity-60">
                        Conferência indisponível
                    </button>
                </SettingsRow>
                <SettingsRow>
                    <div className="min-w-0 space-y-1">
                        <SettingsLabel>Licenças e créditos</SettingsLabel>
                        <SettingsDescription>As licenças das dependências e os créditos serão exibidos conforme forem publicados no pacote.</SettingsDescription>
                    </div>
                    <CheckCircle2 className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </SettingsRow>
            </GlassCardUI>
            <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4" data-state="success" role="status">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
                <p className="text-sm leading-6 text-slate-700">
                    O programa não recebe seus autos, nomes ou uso para esta tela. Nunca publique dados de um caso ao avisar uma falha.
                </p>
            </div>
        </section>
    );
}

export function OfflineNotice() {
    return (
        <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4" data-state="offline" role="status">
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
            <p className="text-sm text-slate-700">Sem internet. O conteúdo local continua disponível, mas esta ação precisa de conexão.</p>
        </div>
    );
}
