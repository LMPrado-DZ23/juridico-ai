import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/services/api-client";
import {
  consultarDatajud,
  normalizarNumeroCnj,
  NumeroCnjSchema,
  type DatajudConsultaResponse,
} from "./consulta";
import { DATAJUD_CONSULTA_HABILITADA } from "./config";

export function DatajudConsultaPage() {
  const { user, profile, loading, isAuthenticated, hasProfileError } = useAuth();
  if (loading) return <p role="status">Validando acesso à consulta.</p>;
  if (!isAuthenticated || hasProfileError || !user?.id || profile?.id !== user.id || !profile.company_id)
    return <p role="alert">Acesso à consulta indisponível. Valide sua sessão e empresa.</p>;
  return (
    <PermissionGate permission="process.view" requireAuthenticated fallback={<p role="alert">Sem permissão para consultar processos.</p>}>
      <Consulta key={`${user.id}:${profile.company_id}`} userId={user.id} />
    </PermissionGate>
  );
}

type Estado = "inicial" | "carregando" | "resultado" | "vazio" | "erro" | "indisponivel";

function Consulta({ userId }: { userId: string }) {
  const [numero, setNumero] = useState("");
  const [erroNumero, setErroNumero] = useState(false);
  const [estado, setEstado] = useState<Estado>("inicial");
  const [resultados, setResultados] = useState<DatajudConsultaResponse["resultados"]>([]);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => { pending.current?.abort(); }, []);

  async function consultar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const parsed = NumeroCnjSchema.safeParse(normalizarNumeroCnj(numero));
    setErroNumero(!parsed.success);
    if (!parsed.success) return;
    setResultados([]);
    if (!DATAJUD_CONSULTA_HABILITADA) {
      setEstado("indisponivel");
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setEstado("carregando");
    try {
      const resposta = await consultarDatajud(parsed.data, userId, controller.signal);
      if (controller.signal.aborted) return;
      setResultados(resposta.resultados);
      setEstado(resposta.resultados.length ? "resultado" : "vazio");
    } catch (error) {
      if (controller.signal.aborted) return;
      setEstado(error instanceof ApiClientError && (error.status === 503 || error.kind === "unavailable")
        ? "indisponivel" : "erro");
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  return (
    <main className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Consulta DataJud</h1>
        <p className="text-sm text-muted-foreground">Consulte metadados e movimentos pelo número CNJ. Os dados públicos podem ser incompletos.</p>
      </header>
      <section aria-label="Consulta por número CNJ" className="space-y-4 rounded-lg border bg-card p-4 sm:p-6">
      {!DATAJUD_CONSULTA_HABILITADA && <p role="status">Consulta DataJud indisponível neste ambiente.</p>}
      <form onSubmit={consultar} noValidate className="max-w-lg space-y-3">
        <Label htmlFor="numero-cnj">Número do processo (CNJ)</Label>
        <Input id="numero-cnj" value={numero} onChange={(event) => { setNumero(event.target.value); setErroNumero(false); }}
          aria-invalid={erroNumero} aria-describedby={erroNumero ? "cnj-ajuda cnj-erro" : "cnj-ajuda"}
          autoComplete="off" spellCheck={false} placeholder="0000000-00.0000.0.00.0000" />
        <p id="cnj-ajuda" className="text-sm text-muted-foreground">Informe os 20 dígitos, com ou sem pontuação.</p>
        {erroNumero && <p id="cnj-erro" role="alert">Informe os 20 dígitos do número CNJ.</p>}
        <Button type="submit" disabled={!DATAJUD_CONSULTA_HABILITADA || estado === "carregando"}>
          {estado === "carregando" ? "Consultando…" : "Consultar"}
        </Button>
      </form>
      {estado === "carregando" && <p role="status">Consultando o DataJud…</p>}
      {estado === "vazio" && <p role="status">Nenhum registro encontrado para este número.</p>}
      {estado === "indisponivel" && DATAJUD_CONSULTA_HABILITADA && <p role="status">Consulta DataJud indisponível neste ambiente.</p>}
      {estado === "erro" && <p role="alert">Não foi possível consultar o DataJud. Tente novamente ou verifique sua sessão.</p>}
      {(estado === "resultado" || estado === "vazio") && (
        <p className="text-sm text-muted-foreground">
          Fonte — Conselho Nacional de Justiça (CNJ) / Base Nacional de Dados do Poder Judiciário (DataJud).
          A atualização dos dados depende do tribunal.{" "}
          <a className="underline" href="https://atos.cnj.jus.br/atos/detalhar/3453" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            Portaria CNJ, art. 4º, § 5º <span className="sr-only">(abre em nova aba)</span>
          </a>
        </p>
      )}
      {estado === "resultado" && (
        <section aria-label="Resultados da consulta" className="space-y-4">
          <p role="status">{resultados.length} registro(s) encontrado(s).</p>
          {resultados.map((item, index) => (
            <article key={`${item.numero_processo}:${item.tribunal}:${index}`} className="rounded-md border p-4 space-y-3">
              <h2 className="text-lg font-semibold">{item.tribunal}</h2>
              <dl className="space-y-1 text-sm">
                <div><dt className="inline font-medium">Número CNJ — </dt><dd className="inline">{item.numero_processo}</dd></div>
                {item.classe && <div><dt className="inline font-medium">Classe — </dt><dd className="inline">{item.classe}</dd></div>}
                {item.orgao_julgador && <div><dt className="inline font-medium">Órgão julgador — </dt><dd className="inline">{item.orgao_julgador}</dd></div>}
                {item.data_ajuizamento && <div><dt className="inline font-medium">Ajuizamento — </dt><dd className="inline">{item.data_ajuizamento}</dd></div>}
              </dl>
              <h3 className="font-medium">Movimentos</h3>
              {item.movimentos.length ? <ul className="list-disc pl-5">
                {item.movimentos.map((movimento, i) => <li key={i}>{movimento.nome}{movimento.data_hora ? ` — ${movimento.data_hora}` : ""}</li>)}
              </ul> : <p className="text-sm">Nenhum movimento informado.</p>}
            </article>
          ))}
        </section>
      )}
      </section>
    </main>
  );
}
