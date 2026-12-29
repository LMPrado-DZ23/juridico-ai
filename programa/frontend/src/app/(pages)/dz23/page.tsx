"use client";

import Link from "next/link";
import {
    ArrowUpRight,
    Bot,
    CheckCircle2,
    FileText,
    FolderOpen,
    Gavel,
    LockKeyhole,
    MessageSquareText,
    Plus,
    Scale,
    ShieldCheck,
} from "lucide-react";
import { DZ23BrandLockup } from "@/app/components/shared/DZ23BrandLockup";
import { AccountSupportPreview } from "@/app/components/dz23/AccountSupportPreview";

const quickLinks = [
    { href: "/projects", label: "Abrir casos", icon: FolderOpen },
    { href: "/library", label: "Consultar autos", icon: FileText },
    { href: "/assistant", label: "Falar com a Sofia", icon: Bot },
    { href: "/tabular-reviews", label: "Revisar documentos", icon: CheckCircle2 },
];

const workstreams = [
    {
        eyebrow: "CASO DEMONSTRATIVO",
        title: "Ação de responsabilidade civil",
        meta: "0000-00 · dados sintéticos",
        status: "Em preparação",
        progress: "62% inventariado",
        tone: "violet",
    },
    {
        eyebrow: "PRÓXIMA REVISÃO",
        title: "Contrato de prestação de serviços",
        meta: "Documento de demonstração",
        status: "Aguardando advogado",
        progress: "3 pontos para revisar",
        tone: "amber",
    },
];

export default function DZ23OverviewPage() {
    return (
        <div className="min-h-full overflow-y-auto bg-[#f7f8fc] px-4 py-5 text-slate-950 sm:px-6 lg:px-10 lg:py-8 dark:bg-[#0b1422] dark:text-white">
            <div className="mx-auto max-w-[1240px]">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <DZ23BrandLockup />
                    <div className="flex items-center gap-2">
                        <span className="rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-200">
                            Demonstração ilustrativa
                        </span>
                        <Link
                            href="/settings"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-violet-300 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                            Configurações
                        </Link>
                    </div>
                </div>

                <section className="mb-7 grid gap-6 lg:grid-cols-[1.12fr_.88fr]">
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(24,32,56,0.07)] sm:p-8 dark:border-slate-700 dark:bg-slate-900">
                        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-200/35 blur-3xl dark:bg-violet-700/20" />
                        <div className="relative">
                            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
                                Área de trabalho jurídica
                            </p>
                            <h1 className="max-w-xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Decisões fundamentadas começam com um caso bem organizado.
                            </h1>
                            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
                                Reúna autos, evidências e argumentos em um fluxo único. A Sofia IA ajuda a organizar o trabalho; a decisão continua com o advogado.
                            </p>
                            <div className="mt-7 flex flex-wrap gap-3">
                                <Link
                                    href="/projects"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#5b35d5] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4c27bd] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                                >
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    Abrir um caso
                                </Link>
                                <Link
                                    href="/assistant"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:border-violet-300 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                                    Falar com a Sofia
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#243d57] bg-[#0b1f33] p-6 text-white shadow-[0_18px_50px_rgba(11,31,51,0.18)] sm:p-7">
                        <div className="mb-7 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Sofia IA</p>
                                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">Pronta para organizar o próximo passo.</h2>
                            </div>
                            <div className="rounded-xl bg-violet-500/20 p-2.5 text-violet-200"><Bot className="h-5 w-5" aria-hidden="true" /></div>
                        </div>
                        <div className="space-y-3">
                            {[
                                "Inventariar documentos do caso",
                                "Comparar teses e evidências",
                                "Preparar uma revisão para o advogado",
                            ].map((item, index) => (
                                <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 text-sm text-slate-200">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-violet-200">{index + 1}</span>
                                    {item}
                                </div>
                            ))}
                        </div>
                        <p className="mt-5 border-l-2 border-violet-400 pl-3 text-xs leading-5 text-slate-300">Ações sensíveis permanecem bloqueadas até a revisão humana e a homologação do ambiente.</p>
                    </div>
                </section>

                <section aria-labelledby="atalhos-heading" className="mb-8">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="atalhos-heading" className="text-sm font-semibold text-slate-900 dark:text-slate-100">Atalhos de trabalho</h2>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Navegação da versão inicial</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {quickLinks.map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} className="group flex min-h-20 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-700 dark:bg-slate-900">
                                <span className="flex items-center gap-3 text-sm font-semibold text-slate-800 dark:text-slate-100"><span className="rounded-lg bg-violet-50 p-2 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300"><Icon className="h-4 w-4" aria-hidden="true" /></span>{label}</span>
                                <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-violet-600" aria-hidden="true" />
                            </Link>
                        ))}
                    </div>
                </section>

                <AccountSupportPreview />

                <section aria-labelledby="atividade-heading" className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Visão de trabalho</p><h2 id="atividade-heading" className="mt-1 text-xl font-semibold tracking-[-0.025em]">Casos e revisões recentes</h2></div>
                            <Link href="/projects" className="text-sm font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300">Ver todos</Link>
                        </div>
                        <div className="space-y-3">
                            {workstreams.map((item) => (
                                <div key={item.title} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                                    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[0.16em] text-slate-500 dark:text-slate-400">{item.eyebrow}</p><h3 className="mt-1 font-semibold">{item.title}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.meta}</p></div><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.tone === "amber" ? "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200" : "bg-violet-50 text-violet-800 dark:bg-violet-950/40 dark:text-violet-200"}`}>{item.status}</span></div>
                                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"><span>{item.progress}</span><span>Dados sintéticos</span></div>
                                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-full rounded-full ${item.tone === "amber" ? "w-1/3 bg-amber-400" : "w-3/5 bg-violet-500"}`} /></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900" aria-label="Governança da demonstração">
                        <div className="flex items-center gap-3"><div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></div><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Governança</p><h2 className="mt-1 text-lg font-semibold">Controles explícitos</h2></div></div>
                        <div className="mt-5 space-y-3 text-sm"><div className="flex gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" /><span>Empresa, perfil e permissões acompanham a sessão autenticada.</span></div><div className="flex gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70"><Gavel className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" /><span>A IA sugere; a aprovação da peça é sempre humana.</span></div><div className="flex gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70"><Scale className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden="true" /><span>Fontes e pendências serão exibidas junto de cada resultado.</span></div></div>
                        <p className="mt-5 text-xs leading-5 text-slate-500 dark:text-slate-400">O projeto está em implantação. Serviços, integrações e dados reais dependem da homologação correspondente.</p>
                    </aside>
                </section>
            </div>
        </div>
    );
}
