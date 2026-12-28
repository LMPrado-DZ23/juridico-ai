import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { ApiClientError } from "@/services/api-client";
import {
  normalizeDiligence,
  type DiligenceMode,
  type DiligenceResponse,
} from "../contracts/diligencia";
import { queryDiligence } from "../services/diligencia";

const modes: { id: DiligenceMode; label: string; hint: string }[] = [
  { id: "cnj", label: "Número CNJ", hint: "Informe os 20 dígitos do processo." },
  {
    id: "termo",
    label: "Tema jurídico",
    hint: "O tema será enviado aos conectores públicos habilitados. Não inclua nomes, CPF ou dados sigilosos.",
  },
  { id: "cnpj", label: "CNPJ", hint: "Informe os 14 caracteres do CNPJ." },
  { id: "cep", label: "CEP", hint: "Informe os 8 dígitos do CEP." },
];
const portals = [
  { label: "Jus.br", url: "https://www.jus.br/" },
  { label: "Jusbrasil", url: "https://www.jusbrasil.com.br/busca" },
  { label: "Escavador", url: "https://www.escavador.com/busca" },
];

type Props = {
  userId: string;
  companyId: string;
  search?: typeof queryDiligence;
};

// O consumidor remonta o componente quando a identidade ou a empresa muda.
export function DiligenceWorkspace({ userId, companyId, search = queryDiligence }: Props) {
  const online = useOnlineStatus();
  const [mode, setMode] = useState<DiligenceMode>("cnj");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<DiligenceResponse | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const inFlight = useRef(false);
  const wasOffline = useRef(!online);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (online && wasOffline.current) setMessage("");
    wasOffline.current = !online;
    if (!online) {
      active.current?.abort();
      setValue("");
      setResult(null);
      setMessage("Sem conexão. Nenhuma consulta será enviada.");
    }
  }, [online]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!online || inFlight.current || !userId || !companyId) return;
    const normalized = normalizeDiligence(mode, value);
    if (normalized === null) {
      setMessage(
        mode === "termo" && /^\d{11}$/.test(value.replace(/\D/g, ""))
          ? "CPF não é consultado pelas fontes abertas. Use um dos portais externos."
          : "Confira o formato informado antes de pesquisar.",
      );
      setResult(null);
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    inFlight.current = true;
    setBusy(true);
    setResult(null);
    setMessage("");
    try {
      const data = await search({ userId, companyId, signal: controller.signal }, mode, normalized);
      if (!controller.signal.aborted) {
        setResult(data);
        setMessage(data.resultados.length + " resultado(s) retornado(s).");
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessage(
          error instanceof ApiClientError && error.kind === "unauthorized"
            ? "Sua sessão expirou. Entre novamente."
            : error instanceof ApiClientError && error.kind === "forbidden"
              ? "Você não tem permissão para esta consulta."
              : "Não foi possível concluir a consulta. Tente novamente.",
        );
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <section aria-label="Central de diligências" className="space-y-4">
      <form onSubmit={submit} className="space-y-3">
        <Label htmlFor="diligence-mode">Tipo de consulta</Label>
        <select
          id="diligence-mode"
          value={mode}
          disabled={busy}
          className="min-h-11 w-full rounded-md border bg-background px-3"
          onChange={(event) => {
            setMode(event.target.value as DiligenceMode);
            setValue("");
            setResult(null);
            setMessage("");
          }}
        >
          {modes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <Label htmlFor="diligence-value">Termo ou número</Label>
        <Input
          id="diligence-value"
          value={value}
          maxLength={200}
          disabled={busy}
          aria-describedby="diligence-hint"
          onChange={(event) => {
            setValue(event.target.value);
            setResult(null);
            setMessage("");
          }}
        />
        <p id="diligence-hint" className="text-sm text-muted-foreground">
          {modes.find((item) => item.id === mode)?.hint}
        </p>
        <Button type="submit" disabled={!online || busy || !value.trim()}>
          Pesquisar
        </Button>
      </form>
      <p role="status" aria-live="polite">
        {busy ? "Consultando fontes…" : message}
      </p>
      {online && mode === "termo" && (
        <aside className="space-y-2" aria-label="Portais externos">
          <p className="text-sm">
            Para nome ou CPF, consulte o portal externo. O termo não será enviado automaticamente.
          </p>
          <div className="flex flex-wrap gap-3">
            {portals.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline"
              >
                {portal.label}
              </a>
            ))}
          </div>
        </aside>
      )}
      {online && result && (
        <div className="space-y-3">
          {result.resultados.map((item) => (
            <article key={item.id} className="border-b py-3">
              <h2 className="font-semibold">{item.titulo}</h2>
              <p className="text-sm text-muted-foreground">Fonte: {item.conector}</p>
              {item.numero_processo && <p>Processo: {item.numero_processo}</p>}
              {item.descricao && <p>{item.descricao}</p>}
              {item.movimentos?.map((movement, index) => (
                <p key={index}>
                  {movement.data} · {movement.descricao}
                </p>
              ))}
              {item.fonte_url && (
                <a
                  href={item.fonte_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline"
                >
                  Consultar fonte
                </a>
              )}
            </article>
          ))}
          {result.external_fallback_required && (
            <aside className="space-y-2">
              <h2 className="font-semibold">Consulta em portal externo</h2>
              <p className="text-sm">
                A busca por nome ou CPF pode exigir consulta no portal. Nenhum dado será enviado
                automaticamente.
              </p>
              <div className="flex flex-wrap gap-3">
                {portals.map((portal) => (
                  <a
                    key={portal.url}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center underline"
                  >
                    {portal.label}
                  </a>
                ))}
              </div>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
