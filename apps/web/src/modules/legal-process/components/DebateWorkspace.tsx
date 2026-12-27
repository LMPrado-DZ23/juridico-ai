import { useEffect, useRef, useState } from "react";
import { DraftReferencePathSchema } from "@dz23/contracts";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  debateRoles,
  validateDebateStart,
  type DebateCommand,
  type DebateSelection,
  type DebateStartInput,
  type DebateWorkspaceConnection,
} from "../contracts/debate-workspace";

const labels = { defesa: "Defesa", critico: "Crítico", avaliador: "Avaliador", auditor: "Auditor" };
const field = "rounded-md border bg-background px-3 py-2 text-sm";
const emptySelections = (): DebateSelection => ({
  defesa: { providerId: "", modelId: "" },
  critico: { providerId: "", modelId: "" },
  avaliador: { providerId: "", modelId: "" },
  auditor: { providerId: "", modelId: "" },
});

export function DebateWorkspace({ connection }: { connection: DebateWorkspaceConnection }) {
  const { snapshot } = connection;
  const [selections, setSelections] = useState(emptySelections);
  const [rounds, setRounds] = useState("1");
  const [tokens, setTokens] = useState(String(snapshot.maxTokens));
  const [centavos, setCentavos] = useState(String(snapshot.maxCentavos));
  const [instruction, setInstruction] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const attempt = useRef<{
    command: DebateCommand;
    key: string;
    execute: DebateWorkspaceConnection["execute"];
  } | null>(null);
  const busy = useRef(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const submittedType = useRef<DebateCommand["type"] | null>(null);
  const awaitingConfirmation =
    submitted !== null && !snapshot.acknowledgedOperationKeys.includes(submitted);
  useEffect(() => {
    if (submitted && snapshot.acknowledgedOperationKeys.includes(submitted)) {
      if (submittedType.current === "intervene") setInstruction("");
      submittedType.current = null;
      setSubmitted(null);
    }
  }, [submitted, snapshot.acknowledgedOperationKeys]);
  const session = snapshot.session;
  const input: DebateStartInput = {
    selections,
    rounds: Number(rounds),
    maxTokens: Number(tokens),
    maxCentavos: Number(centavos),
  };
  async function send(command?: DebateCommand) {
    if (busy.current || awaitingConfirmation) return;
    if (command) {
      if (attempt.current) return;
      attempt.current = { command, key: crypto.randomUUID(), execute: connection.execute };
    }
    const current = attempt.current;
    if (!current) return;
    busy.current = true;
    setPending(true);
    setFailed(false);
    try {
      await current.execute(current.command, current.key);
      submittedType.current = current.command.type;
      setSubmitted(current.key);
      attempt.current = null;
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const confirmedAttempt =
    attempt.current !== null && snapshot.acknowledgedOperationKeys.includes(attempt.current.key);
  const locked = pending || failed || awaitingConfirmation;
  function start() {
    const problems = validateDebateStart(input, snapshot);
    setErrors(problems);
    if (!problems.length) void send({ type: "start", input });
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sala de debate multi-IA</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(!snapshot.inventoryComplete || !snapshot.canStart) && !session && (
          <Alert>
            <AlertTitle>Abertura bloqueada</AlertTitle>
            <AlertDescription>
              São necessários autos completos e permissão do servidor.
            </AlertDescription>
          </Alert>
        )}
        {!session && snapshot.inventoryComplete && snapshot.canStart && (
          <fieldset disabled={locked} className="space-y-3">
            <legend className="font-medium">Configuração do debate</legend>
            {debateRoles.map((role) => {
              const selected = selections[role];
              const provider = snapshot.providers.find(
                (p) => p.id === selected.providerId && p.oficial,
              );
              return (
                <div key={role} className="grid gap-2 sm:grid-cols-2">
                  <label className="grid gap-1">
                    {labels[role]} — provedor
                    <select
                      className={field}
                      value={selected.providerId}
                      onChange={(e) =>
                        setSelections((old) => ({
                          ...old,
                          [role]: { providerId: e.target.value, modelId: "" },
                        }))
                      }
                    >
                      <option value="">Selecione</option>
                      {snapshot.providers
                        .filter((p) => p.oficial)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nome}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="grid gap-1">
                    {labels[role]} — modelo
                    <select
                      className={field}
                      disabled={!provider}
                      value={selected.modelId}
                      onChange={(e) =>
                        setSelections((old) => ({
                          ...old,
                          [role]: { ...old[role], modelId: e.target.value },
                        }))
                      }
                    >
                      <option value="">Selecione</option>
                      {provider?.modelos
                        .filter((m) => m.autorizado)
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nome}
                          </option>
                        ))}
                    </select>
                  </label>
                </div>
              );
            })}
            <label className="grid gap-1">
              Rodadas
              <input
                className={field}
                type="number"
                min={1}
                max={snapshot.maxRounds}
                value={rounds}
                onChange={(e) => setRounds(e.target.value)}
              />
            </label>
            <label className="grid gap-1">
              Limite de tokens
              <input
                className={field}
                type="number"
                min={1}
                max={snapshot.maxTokens}
                value={tokens}
                onChange={(e) => setTokens(e.target.value)}
              />
            </label>
            <label className="grid gap-1">
              Limite em centavos
              <input
                className={field}
                type="number"
                min={1}
                max={snapshot.maxCentavos}
                value={centavos}
                onChange={(e) => setCentavos(e.target.value)}
              />
            </label>
            <Button type="button" onClick={start}>
              Iniciar debate
            </Button>
          </fieldset>
        )}
        {errors.length > 0 && (
          <Alert variant="destructive">
            <AlertTitle>Verifique a configuração</AlertTitle>
            <AlertDescription>
              {errors.map((error) => (
                <p key={error}>{error}</p>
              ))}
            </AlertDescription>
          </Alert>
        )}
        {session && (
          <section className="space-y-3" aria-label="Sessão de debate">
            <h3 className="font-medium">Sessão — {session.status}</h3>
            <p>Tokens consumidos — {session.tokensConsumidos ?? "Não informado"}</p>
            <p>
              Custo —{" "}
              {session.custoReais == null ? "Não informado" : `R$ ${session.custoReais.toFixed(2)}`}
            </p>
            {session.mensagens?.map((message) => (
              <div className="rounded-md border p-3" key={message.id}>
                <h4 className="font-medium">
                  {labels[message.papel]} — rodada {message.rodada}
                </h4>
                {message.resultado && <p>{message.resultado}</p>}
                {message.justificativa && <p>{message.justificativa}</p>}
                {(
                  [
                    ["Argumentos", message.argumentos],
                    ["Objeções", message.objecoes],
                    ["Respostas", message.respostas],
                  ] as const
                ).map(([title, items]) =>
                  items?.length ? (
                    <div key={title}>
                      <h5 className="font-medium">{title}</h5>
                      <ul className="list-disc pl-5">
                        {items.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null,
                )}
                <p>
                  Tokens — {message.tokens ?? "Não informado"} · Custo —{" "}
                  {message.custoReais == null
                    ? "Não informado"
                    : `R$ ${message.custoReais.toFixed(2)}`}
                </p>
                {!!message.referencias?.length && (
                  <ul aria-label="Referências da mensagem" className="space-y-2 text-sm">
                    {message.referencias.map((reference) => {
                      // O contrato aceita campos adicionais. Só navegue quando o caminho
                      // interno fornecido for válido.
                      const path = DraftReferencePathSchema.safeParse(reference.pagina_url);
                      return (
                        <li key={reference.id}>
                          {path.success ? (
                            <a className="text-primary underline" href={path.data}>
                              {reference.descricao}
                            </a>
                          ) : (
                            <span>{reference.descricao}</span>
                          )}
                          <p>Fonte · {reference.fonte || "Não informada"}</p>
                          <p>Página · {reference.pagina ?? "Não informada"}</p>
                          <p>Versão · {reference.versao || "Não informada"}</p>
                          <p>Estado do validador · {reference.estadoValidador || "Não informado"}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
            {!!session.intervencoes?.length && (
              <div className="space-y-2">
                <h4 className="font-medium">Intervenções registradas</h4>
                {session.intervencoes.map((item) => (
                  <div className="rounded-md border p-3" key={item.id}>
                    <p>{item.instrucao}</p>
                    {item.autor != null && <p>Autor · {item.autor}</p>}
                    {item.versao != null && <p>Versão · {item.versao}</p>}
                    {item.criadoEm && <p>Data · {item.criadoEm}</p>}
                    {item.teseDescartada && <p>Tese descartada · {item.teseDescartada}</p>}
                    {item.justificativaDescarte && (
                      <p>Justificativa · {item.justificativaDescarte}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {session.controles?.pausar && (
                <Button
                  disabled={locked}
                  onClick={() => void send({ type: "pause", sessionId: session.id })}
                >
                  Pausar
                </Button>
              )}
              {session.controles?.retomar && (
                <Button
                  disabled={locked}
                  onClick={() => void send({ type: "resume", sessionId: session.id })}
                >
                  Retomar
                </Button>
              )}
              {session.controles?.cancelar && (
                <Button
                  disabled={locked}
                  onClick={() => void send({ type: "cancel", sessionId: session.id })}
                >
                  Cancelar
                </Button>
              )}
            </div>
            {snapshot.canIntervene && (
              <div className="space-y-2">
                <label className="grid gap-1">
                  Instrução de intervenção
                  <textarea
                    className={field}
                    value={instruction}
                    disabled={locked}
                    onChange={(e) => setInstruction(e.target.value)}
                  />
                </label>
                <Button
                  disabled={locked || !instruction.trim()}
                  onClick={() =>
                    void send({
                      type: "intervene",
                      sessionId: session.id,
                      instruction: instruction.trim(),
                    })
                  }
                >
                  Enviar intervenção
                </Button>
              </div>
            )}
          </section>
        )}
        {awaitingConfirmation && (
          <p role="status">Aguardando confirmação do comando pelo servidor.</p>
        )}
        {pending && <p role="status">Enviando comando…</p>}
        {failed && (
          <Alert variant="destructive">
            <AlertTitle>Falha ao enviar comando</AlertTitle>
            <AlertDescription>
              O resultado não foi confirmado.{" "}
              {!confirmedAttempt && (
                <Button disabled={pending} onClick={() => void send()}>
                  Tentar novamente
                </Button>
              )}
              {confirmedAttempt && (
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() => {
                    if (attempt.current?.command.type === "intervene") setInstruction("");
                    attempt.current = null;
                    setFailed(false);
                    setErrors([]);
                  }}
                >
                  Revisar resultado confirmado
                </Button>
              )}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
