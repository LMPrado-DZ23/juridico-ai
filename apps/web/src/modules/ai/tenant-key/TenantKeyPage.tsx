import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { LEGACY_SESSION_INVALIDATED } from "@/services/auth/legacy-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  KeyMutationSchema,
  ProviderSchema,
  type KeyAction,
  type KeyOverview,
} from "@dz23/contracts";
import { KEY_BACKEND_HOMOLOGADO, KeyServiceError, tenantKeyService } from "./service";

const names: Partial<Record<string, string>> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  deepseek: "DeepSeek",
};

function providerName(provider: string) {
  const known = ProviderSchema.safeParse(provider);
  return known.success ? (names[known.data] ?? known.data) : provider;
}

function accountTypesFor(overview: KeyOverview | null, provider: string) {
  const known = ProviderSchema.safeParse(provider);
  return known.success ? (overview?.tipos_conta_permitidos[known.data] ?? []) : [];
}

// O identificador auxilia a recuperação. A exclusão é garantida pelo servidor.
const pendingOperations = new Map<string, string>();
function pendingId(scope: string) {
  try {
    return pendingOperations.get(scope) ?? sessionStorage.getItem("tenant-key-operation:" + scope);
  } catch {
    return pendingOperations.get(scope);
  }
}
function rememberOperation(scope: string, id?: string, expected?: string) {
  if (expected && pendingId(scope) !== expected) return;
  if (id) pendingOperations.set(scope, id);
  else pendingOperations.delete(scope);
  try {
    if (id) sessionStorage.setItem("tenant-key-operation:" + scope, id);
    else sessionStorage.removeItem("tenant-key-operation:" + scope);
  } catch {
    // A descoberta autenticada no servidor continua obrigatória.
  }
}

type Challenge = { action: KeyAction; provider: string; id: string };

export function TenantKeyPage() {
  const { loading, isAuthenticated, hasProfileError, profile, user } = useAuth();
  const [invalidated, setInvalidated] = useState(false);
  useEffect(() => {
    const invalidate = () => setInvalidated(true);
    window.addEventListener(LEGACY_SESSION_INVALIDATED, invalidate);
    return () => window.removeEventListener(LEGACY_SESSION_INVALIDATED, invalidate);
  }, []);
  if (invalidated)
    return (
      <p role="alert">
        Sua sessão expirou. <a href="/auth/login">Entre novamente</a> para gerenciar chaves.
      </p>
    );
  if (loading) return <p role="status">Validando sessão…</p>;
  if (
    hasProfileError ||
    !isAuthenticated ||
    !user?.id ||
    !profile?.company_id ||
    profile.id !== user.id ||
    profile.role?.name !== "admin_empresa"
  ) {
    return <p role="alert">Acesso restrito ao administrador da empresa.</p>;
  }
  if (!KEY_BACKEND_HOMOLOGADO) {
    return (
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <header className="space-y-2 border-b pb-5">
          <p className="text-sm text-muted-foreground">Configurações da empresa</p>
          <h1 className="text-2xl font-semibold">Chaves próprias de IA</h1>
        </header>
        <section role="alert" className="space-y-3">
          <h2 className="font-semibold">BLOQUEADO_POR_BACKEND</h2>
          <p>O backend de chaves ainda não foi homologado. Nenhuma chave será solicitada.</p>
        </section>
        <div className="flex flex-wrap gap-2">
          <Button disabled>Cadastrar</Button>
          <Button disabled>Trocar</Button>
          <Button disabled variant="outline">
            Apagar
          </Button>
        </div>
      </main>
    );
  }
  return (
    <TenantKeyControls
      companyId={profile.company_id}
      key={JSON.stringify([user.id, profile.company_id])}
      userId={user.id}
      scope={JSON.stringify([user.id, profile.company_id])}
    />
  );
}

function TenantKeyControls({
  userId,
  companyId,
  scope,
}: {
  userId: string;
  companyId: string;
  scope: string;
}) {
  const online = useOnlineStatus();
  const [overview, setOverview] = useState<KeyOverview | null>(null);
  const [state, setState] = useState<"loading" | "blocked" | "ready" | "sessao" | "proibido">(
    "loading",
  );
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [validationAttempt, setValidationAttempt] = useState(0);
  const [revision, setRevision] = useState(0);
  const [uncertain, setUncertain] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const verified = useRef(false);
  const challengeRequest = useRef<AbortController | null>(null);
  const mutationRequest = useRef<AbortController | null>(null);
  const mutationGeneration = useRef(0);
  const mounted = useRef(false);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const originRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message) messageRef.current?.focus();
  }, [message]);

  useEffect(() => {
    if (challenge) formRef.current?.querySelector<HTMLInputElement>("input")?.focus();
    else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      const origin = originRef.current;
      if (origin?.isConnected && !origin.disabled) origin.focus();
      else headingRef.current?.focus();
    }
  }, [challenge]);

  useEffect(() => {
    if (validationAttempt) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [validationAttempt]);

  useEffect(() => {
    const mutationVersion = mutationGeneration;
    mounted.current = true;
    return () => {
      mounted.current = false;
      mutationVersion.current++;
      challengeRequest.current?.abort();
      mutationRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    const refresh = () => {
      if (!mutationRequest.current) setRevision((n) => n + 1);
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  useEffect(() => {
    // A mutação local termina e solicita nova reconciliação no bloco finally.
    if (mutationRequest.current) return;
    let current = true;
    const controller = new AbortController();
    const reconciliationGeneration = mutationGeneration.current;
    const isCurrentReconciliation = () =>
      current &&
      mutationGeneration.current === reconciliationGeneration &&
      !mutationRequest.current;
    // Mantem o formulario montado durante a verificacao em segundo plano.
    // O envio fica bloqueado ate a confirmacao da autorizacao.
    const invalidate = () => {
      verified.current = false;
      generation.current++;
      challengeRequest.current?.abort();
      challengeRequest.current = null;
      if (!mutationRequest.current) {
        inFlight.current = false;
        setBusy(false);
      }
      setChallenge(null);
      setFieldErrors({});
      setOverview(null);
    };
    if (!mutationRequest.current && !challengeRequest.current) {
      inFlight.current = false;
      setBusy(false);
    }
    if (!online) {
      invalidate();
      setRefreshing(false);
      setState("blocked");
    } else {
      setRefreshing(true);
      if (!verified.current) setState("loading");
      const reconcile = async () => {
        const id = pendingId(scope);
        if (id) {
          let result;
          try {
            result = await tenantKeyService.result(userId, companyId, id, controller.signal);
          } catch (error) {
            if (!isCurrentReconciliation()) return null;
            if (!(error instanceof KeyServiceError) || error.kind !== "bloqueado") throw error;
            // Sem resposta terminal não há prova de que a operação não ocorreu.
            // O desafio não é persistido e a reserva não deve ser recriada.
            return { blocked: true, overview: null };
          }
          if (!isCurrentReconciliation()) return null;
          if (mutationRequest.current || pendingId(scope) !== id) return null;
          if (result.status === "PENDENTE") return { blocked: true, overview: null };
          rememberOperation(scope, undefined, id);
          setMessage(
            result.status === "CONCLUIDO"
              ? "Operação confirmada pelo servidor."
              : "Operação rejeitada pelo servidor. Inicie uma nova verificação.",
          );
        }
        const active = await tenantKeyService.current(userId, companyId, controller.signal);
        if (!isCurrentReconciliation()) return null;
        if (mutationRequest.current) return null;
        if (active.bloqueada || active.operacao?.status === "PENDENTE") {
          if (active.operacao?.usuario_id === userId && !pendingId(scope))
            rememberOperation(scope, active.operacao.operacao_id);
          return { blocked: true, overview: null };
        }
        const result = await tenantKeyService.overview(userId, controller.signal, companyId);
        return { blocked: false, overview: result };
      };
      void reconcile()
        .then((result) => {
          if (isCurrentReconciliation() && result) {
            if (result.blocked || !result.overview) {
              invalidate();
            } else {
              verified.current = true;
              const next = result.overview;
              setChallenge((previous) => {
                if (!previous) return previous;
                const exists = next.chaves.some((key) => key.provedor === previous.provider);
                const allowed = next.provedores_permitidos.some(
                  (provider) => provider === previous.provider,
                );
                if (
                  previous.action === "apagar"
                    ? exists
                    : allowed && (previous.action === "trocar" ? exists : !exists)
                )
                  return previous;
                return null;
              });
            }
            setUncertain(result.blocked);
            setOverview(result.overview);
            setRefreshing(false);
            setState("ready");
          }
        })
        .catch((error: unknown) => {
          if (isCurrentReconciliation()) {
            invalidate();
            setRefreshing(false);
            setState(
              error instanceof KeyServiceError &&
                (error.kind === "sessao" || error.kind === "proibido")
                ? error.kind
                : "blocked",
            );
          }
        });
    }
    return () => {
      current = false;
      controller.abort();
    };
  }, [online, revision, userId, companyId, scope]);

  function showAccessError(error: unknown) {
    if (!(error instanceof KeyServiceError)) return false;
    if (error.kind === "sessao") {
      setState("sessao");
      return true;
    }
    if (error.kind === "proibido") {
      setState("proibido");
      return true;
    }
    return false;
  }

  async function start(action: KeyAction, provider: string, origin: HTMLButtonElement) {
    if (challenge || inFlight.current || uncertain || refreshing || !online || state !== "ready")
      return;
    inFlight.current = true;
    const requestGeneration = ++generation.current;
    const controller = new AbortController();
    challengeRequest.current = controller;
    originRef.current = origin;
    setBusy(true);
    setMessage("");
    setChallenge(null);
    try {
      const result = await tenantKeyService.challenge(
        userId,
        action,
        provider,
        controller.signal,
        companyId,
      );
      if (controller.signal.aborted || !mounted.current || generation.current !== requestGeneration)
        return;
      setChallenge({ action, provider, id: result.desafio_id });
    } catch (error) {
      if (controller.signal.aborted || !mounted.current || generation.current !== requestGeneration)
        return;
      if (showAccessError(error)) return;
      if (error instanceof KeyServiceError && error.kind === "bloqueado") setState("blocked");
      setMessage("Não foi possível iniciar a verificação MFA. Tente novamente.");
    } finally {
      if (
        !controller.signal.aborted &&
        mounted.current &&
        generation.current === requestGeneration
      ) {
        challengeRequest.current = null;
        inFlight.current = false;
        setBusy(false);
      }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || inFlight.current || uncertain || refreshing || !online || state !== "ready")
      return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const code = String(data.get("codigo") ?? "");
    const key = String(data.get("chave") ?? "");
    const tipoConta = String(data.get("tipo_conta") ?? "");
    const consent =
      ["sem_treinamento", "retencao", "contrato", "transferencia"].every(
        (field) => data.get(field) === "on",
      ) && accountTypesFor(overview, challenge.provider).includes(tipoConta);
    const errors: Record<string, string> = {};
    if (!/^\d{6}$/.test(code)) errors.codigo = "Informe os seis dígitos do novo código MFA.";
    if (challenge.action !== "apagar") {
      if (key.trim().length < 8 || key.length > 4096) {
        errors.chave = "Informe uma chave de 8 a 4096 caracteres.";
      }
      if (!accountTypesFor(overview, challenge.provider).includes(tipoConta)) {
        errors.tipo_conta = "Selecione um tipo de conta permitido.";
      }
      if (!consent) {
        for (const field of ["sem_treinamento", "retencao", "contrato", "transferencia"]) {
          if (data.get(field) !== "on") errors[field] = "Confirme esta declaração.";
        }
      }
    }
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setValidationAttempt((n) => n + 1);
      return;
    }
    setFieldErrors({});
    const common = { provedor: challenge.provider, desafio_id: challenge.id, codigo_mfa: code };
    const operation =
      challenge.action === "apagar"
        ? { ...common, acao: "apagar" as const }
        : {
            ...common,
            acao: challenge.action,
            chave: key,
            aceite_lgpd: {
              tipo_conta: tipoConta,
              sem_treinamento: true as const,
              retencao: true as const,
              contrato: true as const,
              transferencia: true as const,
            },
          };
    // Valida o contrato completo antes de apagar o formulário ou marcar o envio.
    const parsedOperation = KeyMutationSchema.safeParse(operation);
    if (!parsedOperation.success) {
      if (challenge.action !== "apagar") {
        setFieldErrors({
          chave: "A chave contém caracteres ou formato não aceitos pelo contrato.",
        });
        setValidationAttempt((n) => n + 1);
      } else {
        setMessage("O desafio MFA não pôde ser validado. Cancele e inicie uma nova operação.");
      }
      return;
    }
    if (typeof crypto === "undefined" || !crypto.randomUUID) {
      setMessage("O navegador não oferece geração segura de identificadores.");
      return;
    }
    if (pendingId(scope)) {
      setUncertain(true);
      setRevision((n) => n + 1);
      return;
    }
    const operationId = crypto.randomUUID();
    form.reset();
    const controller = new AbortController();
    const operationGeneration = ++mutationGeneration.current;
    const isCurrentOperation = () =>
      mounted.current &&
      mutationGeneration.current === operationGeneration &&
      mutationRequest.current === controller &&
      !controller.signal.aborted;
    mutationRequest.current = controller;
    rememberOperation(scope, operationId);
    setUncertain(true);
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    setChallenge(null);
    headingRef.current?.focus();
    try {
      const reservation = await tenantKeyService.reserve(
        userId,
        companyId,
        operationId,
        {
          desafio_id: parsedOperation.data.desafio_id,
          acao: parsedOperation.data.acao,
          provedor: parsedOperation.data.provedor,
        },
        controller.signal,
      );
      if (!isCurrentOperation() || pendingId(scope) !== operationId) return;
      if (reservation.status !== "PENDENTE") throw new KeyServiceError("falha");
      const result = await tenantKeyService.mutate(
        userId,
        companyId,
        operationId,
        parsedOperation.data,
        controller.signal,
      );
      if (!isCurrentOperation() || pendingId(scope) !== operationId) return;
      if (result.status !== "PENDENTE") rememberOperation(scope, undefined, operationId);
      setUncertain(result.status === "PENDENTE");
      setMessage(
        result.status === "CONCLUIDO"
          ? "Operação confirmada pelo servidor."
          : result.status === "REJEITADO"
            ? "Operação rejeitada pelo servidor."
            : "Operação pendente de confirmação.",
      );
    } catch (error) {
      // Sem código de negócio contratado, toda falha de mutação exige reconciliação.
      if (!isCurrentOperation()) return;
      setUncertain(true);
      if (showAccessError(error)) return;
      setMessage(
        "Não foi possível confirmar a operação. Consulte o estado antes de tentar novamente.",
      );
    } finally {
      if (isCurrentOperation()) {
        mutationRequest.current = null;
        inFlight.current = false;
        setBusy(false);
        setRevision((n) => n + 1);
      }
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="space-y-2 border-b pb-5">
        <p className="text-sm text-muted-foreground">Configurações da empresa</p>
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold">
          Chaves próprias de IA
        </h1>
        <p>Gerencie as credenciais dos provedores contratados pela empresa.</p>
      </header>
      <aside className="space-y-2 rounded-md border p-4 text-sm">
        <h2 className="font-semibold">Revogação e cobrança</h2>
        <p>
          Ao trocar ou apagar uma chave, chamadas ainda não enviadas devem ser canceladas. Uma
          chamada já recebida pelo provedor pode continuar sendo processada e cobrada. Sua resposta
          deve ser descartada.
        </p>
        <p>
          Revogue também a chave no painel do provedor. A cobrança é feita pelo provedor contratado.
        </p>
      </aside>
      {message && (
        <p ref={messageRef} tabIndex={-1} role="status" aria-live="polite">
          {message}
        </p>
      )}
      {uncertain && !busy && online && state === "ready" && (
        <section role="alert" className="space-y-3 border p-4">
          <p>
            O resultado da operação anterior é incerto. Novas operações permanecem bloqueadas até
            que o servidor comprove a reconciliação. A consulta do resultado autenticado e os
            últimos quatro caracteres não comprovam o resultado da operação anterior.
          </p>
          <Button
            variant="outline"
            disabled={busy || refreshing}
            onClick={() => setRevision((n) => n + 1)}
          >
            Consultar resultado
          </Button>
        </section>
      )}
      {!online ? (
        <p role="alert">Offline. Conecte-se para gerenciar chaves.</p>
      ) : state === "loading" ? (
        <p role="status">Consultando o servidor…</p>
      ) : state === "sessao" ? (
        <section role="alert">
          Sua sessão expirou.{" "}
          <a className="underline" href="/auth/login">
            Entre novamente
          </a>{" "}
          para gerenciar chaves.
        </section>
      ) : state === "proibido" ? (
        <p role="alert">
          Acesso negado pelo servidor. Solicite acesso ao administrador da empresa.
        </p>
      ) : state === "blocked" ? (
        <section role="alert" className="space-y-3">
          <h2 className="font-semibold">BLOQUEADO_POR_BACKEND</h2>
          <p>
            O contrato de chaves ainda não está disponível ou não pôde ser confirmado. Nenhuma chave
            será solicitada.
          </p>
          <Button
            variant="outline"
            disabled={busy || refreshing}
            onClick={() => setRevision((n) => n + 1)}
          >
            Tentar novamente
          </Button>
        </section>
      ) : (
        overview && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Provedores permitidos</h2>
            {overview.provedores_permitidos.length === 0 && <p>Nenhum provedor disponível.</p>}
            {Array.from(
              new Set([
                ...overview.provedores_permitidos,
                ...overview.chaves.map((key) => key.provedor),
              ]),
            ).map((provider) => {
              const allowed = overview.provedores_permitidos.some((item) => item === provider);
              const key = overview.chaves.find((item) => item.provedor === provider);
              const accountTypes = accountTypesFor(overview, provider);
              return (
                <div key={provider} className="space-y-3 rounded-md border p-4">
                  <h3 className="font-medium">{providerName(provider)}</h3>
                  <p>
                    {key
                      ? `Chave cadastrada · final ${key.ultimos_quatro}`
                      : "Sem chave cadastrada"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {allowed && (
                      <Button
                        aria-label={`${key ? "Trocar" : "Cadastrar"} chave de ${providerName(provider)}`}
                        disabled={
                          busy ||
                          uncertain ||
                          refreshing ||
                          !!challenge ||
                          accountTypes.length === 0
                        }
                        onClick={(event) =>
                          void start(key ? "trocar" : "cadastrar", provider, event.currentTarget)
                        }
                      >
                        {key ? "Trocar" : "Cadastrar"}
                      </Button>
                    )}
                    {accountTypes.length === 0 && (
                      <p className="text-sm">Tipo de conta aprovado no G3 indisponível.</p>
                    )}
                    {!allowed && (
                      <p className="text-sm">
                        Provedor fora da lista permitida. A exclusão permanece disponível.
                      </p>
                    )}
                    {key && (
                      <Button
                        aria-label={`Apagar chave de ${providerName(provider)}`}
                        variant="outline"
                        disabled={busy || uncertain || refreshing || !!challenge}
                        onClick={(event) => void start("apagar", provider, event.currentTarget)}
                      >
                        Apagar
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
            {challenge && (
              <form
                key={challenge.id}
                ref={formRef}
                noValidate
                onSubmit={submit}
                className="space-y-4 rounded-md border p-4"
              >
                <h2 className="font-semibold">
                  Confirmar {challenge.action} · {providerName(challenge.provider)}
                </h2>
                <p>
                  Esta operação exige um novo código MFA. O servidor deve validar o desafio para
                  esta operação, uma única vez.
                </p>
                {challenge.action !== "apagar" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="tenant-key-secret">Chave do provedor</Label>
                      <Input
                        id="tenant-key-secret"
                        name="chave"
                        type="password"
                        autoComplete="off"
                        required
                        minLength={8}
                        maxLength={4096}
                        aria-invalid={!!fieldErrors.chave}
                        aria-describedby={fieldErrors.chave ? "tenant-key-secret-error" : undefined}
                      />
                      {fieldErrors.chave && (
                        <p id="tenant-key-secret-error" role="alert">
                          {fieldErrors.chave}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tipo-conta">Tipo de conta aprovado no G3</Label>
                      <select
                        id="tipo-conta"
                        name="tipo_conta"
                        required
                        defaultValue=""
                        aria-invalid={!!fieldErrors.tipo_conta}
                        aria-describedby={fieldErrors.tipo_conta ? "tipo-conta-error" : undefined}
                        className="w-full rounded-md border bg-background p-2"
                      >
                        <option value="">Selecione o tipo de conta</option>
                        {accountTypesFor(overview, challenge.provider).map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {tipo}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.tipo_conta && (
                        <p id="tipo-conta-error" role="alert">
                          {fieldErrors.tipo_conta}
                        </p>
                      )}
                    </div>
                    <fieldset className="space-y-2">
                      <legend className="font-medium">Declarações de tratamento de dados</legend>
                      {(
                        [
                          [
                            "sem_treinamento",
                            "A conta está configurada para não usar os dados em treinamento.",
                          ],
                          ["retencao", "Conferi a política de retenção de dados aprovada no G3."],
                          [
                            "contrato",
                            "A conta possui o contrato de tratamento de dados exigido no G3.",
                          ],
                          [
                            "transferencia",
                            "Conferi as condições de transferência internacional aprovadas no G3.",
                          ],
                        ] as const
                      ).map(([field, label]) => (
                        <label key={field} className="flex items-start gap-2 text-sm">
                          <input
                            name={field}
                            type="checkbox"
                            required
                            className="mt-1"
                            aria-invalid={!!fieldErrors[field]}
                            aria-describedby={
                              fieldErrors[field] ? `tenant-key-${field}-error` : undefined
                            }
                          />
                          <span>
                            {label}
                            {fieldErrors[field] && (
                              <span id={`tenant-key-${field}-error`} role="alert" className="block">
                                {fieldErrors[field]}
                              </span>
                            )}
                          </span>
                        </label>
                      ))}
                    </fieldset>
                  </>
                )}
                <div className="space-y-2">
                  <Label htmlFor="tenant-key-mfa">Código MFA novo</Label>
                  <Input
                    id="tenant-key-mfa"
                    name="codigo"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    aria-invalid={!!fieldErrors.codigo}
                    aria-describedby={fieldErrors.codigo ? "tenant-key-mfa-error" : undefined}
                  />
                  {fieldErrors.codigo && (
                    <p id="tenant-key-mfa-error" role="alert">
                      {fieldErrors.codigo}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={busy || uncertain || refreshing}>
                    {challenge.action === "apagar" ? "Confirmar exclusão" : "Confirmar operação"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setChallenge(null);
                      setFieldErrors({});
                      setMessage("");
                      restoreFocusRef.current = true;
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </section>
        )
      )}
    </main>
  );
}
