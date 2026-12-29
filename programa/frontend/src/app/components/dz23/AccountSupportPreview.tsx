import Link from "next/link";
import { ArrowUpRight, Bell, Bot, CircleHelp, FileClock, LockKeyhole, Users } from "lucide-react";

const items = [
    { label: "Primeiro uso", description: "Revise a empresa, seu perfil e os limites da demonstração.", href: "/settings/account", icon: LockKeyhole, available: true },
    { label: "Perfil", description: "Atualize seu nome e preferências sem perder o que já foi digitado.", href: "/settings/account", icon: Users, available: true },
    { label: "Pessoas e acesso", description: "Consulte a área de pessoas e permissões da empresa.", href: "/organizations", icon: Users, available: true },
    { label: "IA da pessoa", description: "Escolha modelos e veja o que depende de autorização externa.", href: "/settings/models", icon: Bot, available: true },
    { label: "Auditoria", description: "A trilha real será exibida conforme a sessão autorizada.", href: "/organizations", icon: FileClock, available: true },
    { label: "Avisos", description: "Estados importantes aparecem sem revelar dados de casos restritos.", href: null, icon: Bell, available: false },
    { label: "Ajuda", description: "Consulte orientações do programa e os limites da demonstração.", href: "/support", icon: CircleHelp, available: true },
] as const;

export function AccountSupportPreview() {
    return (
        <section aria-labelledby="account-support-title" className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">Orientação do programa</p>
                    <h2 id="account-support-title" className="mt-1 text-xl font-semibold tracking-[-0.025em]">Conta, acesso e ajuda</h2>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Estados claros · dados sintéticos</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {items.map(({ label, description, href, icon: Icon, available }) => {
                    const content = <><span className="flex items-start gap-3"><span className="rounded-lg bg-violet-50 p-2 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300"><Icon className="h-4 w-4" aria-hidden="true" /></span><span><span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</span><span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</span></span></span>{available && <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}</>;
                    return href ? <Link key={label} href={href} className="flex min-h-28 items-start justify-between gap-2 rounded-xl border border-slate-200 p-3 transition hover:border-violet-300 hover:bg-violet-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:hover:border-violet-500/50">{content}</Link> : <div key={label} className="flex min-h-28 items-start justify-between gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40"><div>{content}</div><span className="mt-1 shrink-0 rounded-full bg-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">Em planejamento</span></div>;
                })}
            </div>
        </section>
    );
}
