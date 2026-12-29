"use client";

import { useState } from "react";
import { CheckCircle2, FileSearch, MessageSquare, ShieldAlert } from "lucide-react";

type View = "provas" | "debate";

const evidenceRows = [
    { label: "Contrato principal", state: "Confirmada", tone: "text-emerald-700" },
    { label: "Laudo técnico", state: "Conferência necessária", tone: "text-amber-700" },
    { label: "Citação jurisprudencial", state: "Fonte não validada", tone: "text-sky-700" },
] as const;

const debateRows = [
    { role: "Defesa", text: "Alega que a obrigação foi cumprida no prazo." },
    { role: "Crítico", text: "Solicita a página que comprova a data mencionada." },
    { role: "Avaliador", text: "Registra divergência; não emite decisão." },
] as const;

export function EvidenceDebatePreview() {
    const [view, setView] = useState<View>("provas");

    return (
        <section aria-labelledby="evidence-debate-title" className="mb-4 rounded-xl border border-violet-200 bg-violet-50/60 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">Demonstração simulada</p>
                    <h2 id="evidence-debate-title" className="mt-1 text-base font-semibold text-gray-900">Provas e debate do caso</h2>
                    <p className="mt-1 max-w-2xl text-sm text-gray-600">Dados fictícios para mostrar a navegação. Esta visão não analisa autos, não valida fontes e não representa opinião jurídica.</p>
                </div>
                <div className="flex rounded-lg border border-violet-200 bg-white p-1" role="tablist" aria-label="Visão simulada">
                    <button type="button" role="tab" aria-selected={view === "provas"} className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${view === "provas" ? "bg-violet-700 text-white" : "text-gray-700 hover:bg-violet-50"}`} onClick={() => setView("provas")}>
                        <FileSearch className="h-4 w-4" aria-hidden="true" /> Provas
                    </button>
                    <button type="button" role="tab" aria-selected={view === "debate"} className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${view === "debate" ? "bg-violet-700 text-white" : "text-gray-700 hover:bg-violet-50"}`} onClick={() => setView("debate")}>
                        <MessageSquare className="h-4 w-4" aria-hidden="true" /> Debate
                    </button>
                </div>
            </div>
            {view === "provas" ? (
                <div className="mt-4 grid gap-2 md:grid-cols-3" role="tabpanel" aria-label="Provas simuladas">
                    {evidenceRows.map((row) => (
                        <article key={row.label} className="rounded-lg border border-violet-100 bg-white p-3">
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-900"><CheckCircle2 className="h-4 w-4 text-violet-600" aria-hidden="true" />{row.label}</div>
                            <p className={`mt-2 text-xs font-semibold ${row.tone}`}>{row.state}</p>
                            <p className="mt-1 text-xs text-gray-500">Classificação ilustrativa</p>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="mt-4 space-y-2" role="tabpanel" aria-label="Debate simulado">
                    {debateRows.map((row) => (
                        <article key={row.role} className="flex gap-3 rounded-lg border border-violet-100 bg-white p-3"><span className="min-w-24 text-sm font-semibold text-violet-800">{row.role}</span><p className="text-sm text-gray-700">{row.text}</p></article>
                    ))}
                </div>
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-gray-600"><ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />A revisão humana continua obrigatória; a integração real será liberada apenas com os contratos e fontes homologados.</p>
        </section>
    );
}
