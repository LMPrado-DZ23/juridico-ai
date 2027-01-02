"use client";

import { useEffect, useMemo, useState } from "react";
import { HelpCircle, Search, Send, WifiOff } from "lucide-react";
import { GlassCardUI } from "@mike/ui";
import { SettingsHeading } from "@/app/components/settings/SettingsHeading";
import { SettingsLabel } from "@/app/components/settings/SettingsText";
import { useAuth } from "@/app/contexts/AuthContext";
import { authenticatedFetch } from "@/app/lib/authEvents";
import {
    describeError,
    supportMailtoFor,
    type UserFacingError,
} from "@/app/lib/userFacingError";

const HELP_TOPICS = [
    { group: "Primeiro caso", title: "Enviar os autos", description: "Como enviar documentos com segurança." },
    { group: "Primeiro caso", title: "Entender o inventário", description: "O que conferir antes de pedir uma análise." },
    { group: "Primeiro caso", title: "Conferir página ilegível", description: "Como tratar OCR incompleto sem adivinhar o texto." },
    { group: "IA", title: "Ligar ChatGPT ou Claude", description: "Onde autorizar um provedor de IA." },
    { group: "IA", title: "Gastar menos cota", description: "Como escolher o modelo adequado para cada tarefa." },
    { group: "IA", title: "Por que pedir duas IAs", description: "Como comparar respostas sem substituir sua revisão." },
    { group: "Peça", title: "Resolver citação presa", description: "Como revisar uma citação que não passou na conferência." },
    { group: "Peça", title: "Aprovar com segundo fator", description: "Como concluir uma aprovação sensível." },
    { group: "Peça", title: "Dividir o PDF", description: "Como trabalhar com um documento grande." },
    { group: "Segurança", title: "Trazer a cópia de volta", description: "O que conferir antes de restaurar uma cópia." },
    { group: "Segurança", title: "Trocar de computador", description: "O que ainda depende do contrato de cópia local." },
    { group: "Segurança", title: "Perdi o celular", description: "Como proteger a conta e revogar sessões." },
];

type FeedbackType = "bug" | "question" | "other";

export function HelpSettingsPage() {
    const { user } = useAuth();
    const [query, setQuery] = useState("");
    const [online, setOnline] = useState<boolean | null>(null);
    const [feedbackType, setFeedbackType] = useState<FeedbackType>("question");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState<UserFacingError | null>(null);
    const [showPayload, setShowPayload] = useState(false);

    useEffect(() => {
        const update = () => setOnline(navigator.onLine);
        update();
        window.addEventListener("online", update);
        window.addEventListener("offline", update);
        return () => {
            window.removeEventListener("online", update);
            window.removeEventListener("offline", update);
        };
    }, []);

    const topics = useMemo(() => {
        const normalized = query.trim().toLocaleLowerCase("pt-BR");
        if (!normalized) return HELP_TOPICS;
        return HELP_TOPICS.filter((topic) =>
            `${topic.group} ${topic.title} ${topic.description}`
                .toLocaleLowerCase("pt-BR")
                .includes(normalized),
        );
    }, [query]);

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (isSubmitting || online === false || !subject.trim() || !message.trim()) return;
        setError(null);
        setIsSubmitting(true);
        try {
            const response = await authenticatedFetch("/api/support", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: feedbackType,
                    subject,
                    message,
                    email: user?.email,
                }),
            });
            if (!response.ok) {
                const body = (await response.json().catch(() => ({}))) as { detail?: unknown };
                throw Object.assign(
                    new Error(typeof body.detail === "string" ? body.detail : "Não foi possível enviar o pedido."),
                    { status: response.status, requestId: response.headers.get("x-request-id") },
                );
            }
            setIsSubmitted(true);
        } catch (cause) {
            setError(
                describeError(cause, {
                    action: "enviar sua mensagem",
                    fallback: "Não foi possível enviar sua mensagem. Tente novamente ou use o e-mail do suporte.",
                }),
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="space-y-5" data-page="help-settings" data-testid="help-settings">
            <div>
                <SettingsHeading id="help-heading">Como podemos ajudar?</SettingsHeading>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Orientações rápidas para começar, revisar uma peça e proteger seus dados.</p>
            </div>
            {online === false ? (
                <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4" data-state="offline" role="status">
                    <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
                    <p className="text-sm text-slate-700">Sem internet. A busca e os tópicos locais continuam disponíveis; enviar um pedido de ajuda exige conexão.</p>
                </div>
            ) : null}
            <GlassCardUI>
                <div className="p-4">
                    <label htmlFor="help-search" className="sr-only">Buscar na ajuda</label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                        <input id="help-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar na ajuda" className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                </div>
                {topics.length === 0 ? (
                    <div className="border-t border-gray-100 p-6" data-state="empty">
                        <p className="font-serif text-xl text-gray-900">Nenhum tópico encontrado</p>
                        <p className="mt-1 text-sm text-gray-500">Tente outra palavra ou envie uma pergunta para o suporte.</p>
                    </div>
                ) : (
                    <ul className="grid gap-0 border-t border-gray-100 sm:grid-cols-2">
                        {topics.map((topic) => (
                            <li key={topic.title} className="border-b border-gray-100 p-4 last:border-b-0 sm:even:border-l">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{topic.group}</p>
                                <p className="mt-1 text-sm font-medium text-gray-900">{topic.title}</p>
                                <p className="mt-1 text-sm leading-5 text-gray-500">{topic.description}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </GlassCardUI>
            <GlassCardUI>
                <div className="p-4">
                    <div className="flex items-start gap-3">
                        <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
                        <div>
                            <SettingsLabel>Falar com a DZ23</SettingsLabel>
                            <p className="mt-1 text-sm text-gray-500">O pedido leva apenas o tipo, assunto, mensagem e seu e-mail da conta, se disponível. Você vê tudo antes de enviar.</p>
                        </div>
                    </div>
                    <button type="button" className="mt-3 text-sm font-medium text-blue-700 underline" onClick={() => setShowPayload((value) => !value)}>
                        {showPayload ? "Ocultar o que será enviado" : "Ver o que será enviado"}
                    </button>
                    {showPayload ? <p className="mt-2 rounded-md bg-gray-50 p-3 text-xs text-gray-600" data-testid="help-payload">Nada é enviado até você preencher e confirmar o formulário abaixo.</p> : null}
                </div>
                {isSubmitted ? (
                    <div className="border-t border-gray-100 p-4" data-state="success" role="status">
                        <p className="text-sm font-medium text-green-700">Pedido enviado com sucesso.</p>
                        <p className="mt-1 text-sm text-gray-600">A mensagem foi encaminhada para o suporte. Você pode fechar esta tela.</p>
                    </div>
                ) : (
                    <form onSubmit={submit} className="space-y-4 border-t border-gray-100 p-4">
                        <div>
                            <SettingsLabel>Tipo de pedido</SettingsLabel>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {(["question", "bug", "other"] as const).map((type) => (
                                    <button key={type} type="button" onClick={() => setFeedbackType(type)} aria-pressed={feedbackType === type} className={`rounded-md border px-3 py-2 text-sm ${feedbackType === type ? "border-blue-600 bg-blue-50 text-blue-800" : "border-gray-300 text-gray-700"}`}>
                                        {type === "question" ? "Pergunta" : type === "bug" ? "Falha" : "Outro"}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="help-subject" className="text-sm font-medium text-gray-700">Assunto</label>
                            <input id="help-subject" value={subject} onChange={(e) => setSubject(e.target.value)} required className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                        <div>
                            <label htmlFor="help-message" className="text-sm font-medium text-gray-700">Mensagem</label>
                            <textarea id="help-message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} className="mt-1 w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                        </div>
                        {error ? <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"><p>{error.title}</p><p className="mt-1">{error.message}</p><a className="mt-2 inline-block underline" href={supportMailtoFor(error, `Falha no suporte. Assunto: ${subject}`)}>Enviar por e-mail</a></div> : null}
                        <button type="submit" disabled={isSubmitting || online === false || !subject.trim() || !message.trim()} aria-busy={isSubmitting} className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
                            <Send className="h-4 w-4" aria-hidden="true" />
                            {isSubmitting ? "Enviando…" : "Pedir ajuda"}
                        </button>
                    </form>
                )}
            </GlassCardUI>
        </section>
    );
}
