"use client";

import { useState } from "react";
import { FileText, LockKeyhole, ShieldAlert } from "lucide-react";

type View = "peca" | "citacoes" | "aprovacao";

const citations = [
    { label: "Citação no parágrafo 2", state: "Não confirmada", tone: "text-amber-700", detail: "Fonte e contexto ainda precisam de conferência humana." },
    { label: "Citação no parágrafo 4", state: "Indisponível", tone: "text-slate-600", detail: "A fonte não respondeu; isso não prova inexistência." },
] as const;

export function DraftWorkflowPreview() {
    const [view, setView] = useState<View>("peca");
    const tabs: Array<{ id: View; label: string }> = [
        { id: "peca", label: "Peça · rascunho" },
        { id: "citacoes", label: "Citações" },
        { id: "aprovacao", label: "Aprovação" },
    ];

    return (
        <section aria-labelledby="draft-workflow-title" className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Prévia de fluxo · simulada</p>
                    <h2 id="draft-workflow-title" className="mt-1 text-base font-semibold text-slate-900">Peça, citações e aprovação humana</h2>
                    <p className="mt-1 text-sm text-slate-600">Rascunho sintético para demonstrar estados. Nenhuma citação foi validada e nenhuma decisão foi registrada.</p>
                </div>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">Versão 01 · rascunho</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1 border-b border-slate-200" role="tablist" aria-label="Fluxo de peça simulado">
                {tabs.map((tab) => (
                    <button key={tab.id} type="button" role="tab" aria-selected={view === tab.id} className={`border-b-2 px-3 py-2 text-sm font-medium ${view === tab.id ? "border-violet-700 text-violet-800" : "border-transparent text-slate-600 hover:text-slate-900"}`} onClick={() => setView(tab.id)}>{tab.label}</button>
                ))}
            </div>
            {view === "peca" && (
                <div className="mt-4 grid gap-4 md:grid-cols-[1fr_260px]" role="tabpanel" aria-label="Peça em rascunho simulada">
                    <article className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900"><FileText className="h-4 w-4 text-violet-700" aria-hidden="true" />Manifestação · conteúdo sintético</div>
                        <p className="mt-3 leading-6">Este texto é uma amostra visual de rascunho. O conteúdo final dependerá dos autos, das fontes conferidas e das escolhas do advogado.</p>
                        <p className="mt-3 border-l-2 border-amber-400 pl-3 text-xs text-amber-800">Sugestões automáticas não foram aplicadas. A revisão humana é obrigatória.</p>
                    </article>
                    <aside className="rounded-lg border border-slate-200 p-4 text-sm">
                        <p className="font-semibold text-slate-900">Força do pedido</p>
                        <p className="mt-2 text-xs text-slate-600">Nível oculto até a avaliação e liberação previstas em RQ-72b.</p>
                        <p className="mt-3 text-xs font-semibold text-slate-700">Fatores a revisar</p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600"><li>Vínculo entre fato e prova</li><li>Requisitos do pedido</li><li>Estado das citações</li></ul>
                    </aside>
                </div>
            )}
            {view === "citacoes" && (
                <div className="mt-4 space-y-2" role="tabpanel" aria-label="Citações simuladas">
                    {citations.map((citation) => <article key={citation.label} className="rounded-lg border border-slate-200 p-3"><div className="flex justify-between gap-3 text-sm font-semibold text-slate-900"><span>{citation.label}</span><span className={citation.tone}>{citation.state}</span></div><p className="mt-1 text-xs text-slate-600">{citation.detail}</p></article>)}
                </div>
            )}
            {view === "aprovacao" && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4" role="tabpanel" aria-label="Aprovação simulada">
                    <div className="flex items-start gap-3"><LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" /><div><p className="font-semibold text-amber-900">Aprovação indisponível nesta prévia</p><p className="mt-1 text-sm text-amber-800">A versão é apenas um rascunho sintético. A decisão humana real exige versão exata, citações tratadas, autenticação adicional e contrato de backend homologado.</p></div></div>
                </div>
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-600"><ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />Exportação real e aprovação permanecem bloqueadas até os portões correspondentes.</p>
        </section>
    );
}
