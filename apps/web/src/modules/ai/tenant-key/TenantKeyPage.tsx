import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";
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

// O marcador não contém chave, código MFA ou conteúdo da operação.
const pendingOperations = new Set<string>();
function hasPending(scope: string) {
  if (pendingOperations.has(scope)) return true;
  try {
    return sessionStorage.getItem("tenant-key-pending:" + scope) === "1";
  } catch {
    return pendingOperations.has(scope);
  }
}
function markPending(scope: string, pending: boolean) {
  if (pending) pendingOperations.add(scope);
  else pendingOperations.delete(scope);
  try {
    if (pending) sessionStorage.setItem("tenant-key-pending:" + scope, "1");
    else sessionStorage.removeItem("tenant-key-pending:" + scope);
  } catch {
    /* O marcador em memória continua disponível. */
  }
}

type Challenge = { action: KeyAction; provider: string; id: string };

export function TenantKeyPage() {
  const { loading, isAuthenticated, hasProfileError, profile, user } = useAuth();
  if (loading) return <p role="status">Validando sessão…</p>;
  if (
    hasProfileError ||
    !isAuthenticated ||
    !user?.id ||
    !profile?.company_id ||
    profile.role?.name !== "admin_empresa"
  ) {
    return <p role="alert">Acesso restrito ao administrador da empresa.</p>;
  }
  if (!KEY_BACKEND_HOMOLOGADO) {
    return (
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <header className="space-y-2 border-b pb-5">
          <p className="text-sm text-muted-foreground">Configura��es da empresa</p>
          <h1 className="text-2xl font-semibold">Chaves pr�prias de IA</h1>
        </header>
        <section role="alert" className="space-y-3">
          <h2 className="font-semibold">BLOQUEADO_POR_BACKEND</h2>
          <p>O backend de chaves ainda n�o foi homologado. Nenhuma chave ser� solicitada.</p>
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
      key={`${user.id}:${profile.company_id}`}
      userId={user.id}
      scope={`${user.id}:${profile.company_id}`}
    />
  );
}

function TenantKeyControls({ userId, scope }: { userId: string; scope: string }) {
  const online = useOnlineStatus();
  const [overview, setOverview] = useState<KeyOverview | null>(null);
  const [state, setState] = useState<"loading" | "blocked" | "ready" | "sessao" | "proibido">(
    "loading",
  );
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [uncertain, setUncertain] = useState(() => hasPending(scope));
  const challengeRequest = useRef<AbortController | null>(null);
  const mutationRequest = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const originRef = useRef<HTMLButtonElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message) messageRef.current?.focus();
  }, [message]);

  useEffect(() => {
    if (challenge) formRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [challenge]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      challengeRequest.current?.abort();
      mutationRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    let current = true;
    const controller = new AbortController();
    const requestSequence = generation;
    requestSequence.current++;
    challengeRequest.current?.abort();
    challengeRequest.current = null;
    // A conectividade não libera o envio de uma mutação ainda em andamento.
    if (!mutationRequest.current) {
      inFlight.current = false;
      setBusy(false);
    }
    setOverview(null);
    setChallenge(null);
    if (!online) {
      setState("blocked");
    } else {
      setState("loading");
      tenantKeyService
        .overview(userId, controller.signal)
        .then((result) => {
          if (current) {
            setOverview(result);
            setState("ready");
          }
        })
        .catch((error: unknown) => {
          if (current) {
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
  }, [online, revision, userId]);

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
    if (inFlight.current || hasPending(scope) || !online || state !== "ready") return;
    inFlight.current = true;
    const requestGeneration = ++generation.current;
    const controller = new AbortController();
    challengeRequest.current = controller;
    originRef.current = origin;
    setBusy(true);
    setMessage("");
    setChallenge(null);
    try {
      const result = await tenantKeyService.challenge(userId, action, provider, controller.signal);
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
    if (!challenge || inFlight.current || hasPending(scope) || !online || state !== "ready") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const code = String(data.get("codigo") ?? "");
    const key = String(data.get("chave") ?? "");
    const tipoConta = String(data.get("tipo_conta") ?? "");
    const consent =
      ["sem_treinamento", "retencao", "contrato", "transferencia"].every(
        (field) => data.get(field) === "on",
      ) && accountTypesFor(overview, challenge.provider).includes(tipoConta);
    if (
      !/^\d{6}$/.test(code) ||
      (challenge.action !== "apagar" && (key.trim().length < 8 || key.length > 4096 || !consent))
    ) {
      setMessage("Confira o código MFA, a chave e o aceite solicitado.");
      return;
    }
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
      setMessage("Confira o código MFA, a chave e o aceite solicitado.");
      return;
    }
    form.reset();
    const controller = new AbortController();
    mutationRequest.current = controller;
    markPending(scope, true);
    setUncertain(true);
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    setChallenge(null);
    headingRef.current?.focus();
    try {
      await tenantKeyService.mutate(userId, parsedOperation.data, controller.signal);
      markPending(scope, false);
      if (!mounted.current) return;
      setUncertain(false);
      setMessage("Operação confirmada pelo servidor.");
    } catch (error) {
      // Sem código de negócio contratado, toda falha de mutação exige reconciliação.
      if (!mounted.current) return;
      setUncertain(true);
      if (showAccessError(error)) return;
      setMessage(
        "Não foi possível confirmar a operação. Consulte o estado antes de tentar novamente.",
      );
    } finally {
      mutationRequest.current = null;
      if (mounted.current) {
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
            O resultado da operação anterior é incerto. Confira o estado atual e confirme no
            servidor ou no painel do provedor que não há operação pendente antes de continuar. A
            indicação dos últimos quatro caracteres pode não distinguir uma troca.
          </p>
          <Button variant="outline" onClick={() => setRevision((n) => n + 1)}>
            Atualizar estado
          </Button>
          <Button
            onClick={() => {
              if (inFlight.current || state !== "ready") return;
              markPending(scope, false);
              setUncertain(false);
              setMessage("Reconciliação reconhecida. Uma nova operação exige novo desafio MFA.");
            }}
          >
            Confirmo que verifiquei a operação anterior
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
          <Button variant="outline" onClick={() => setRevision((n) => n + 1)}>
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
                        disabled={busy || uncertain || accountTypes.length === 0}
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
                        disabled={busy || uncertain}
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
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tipo-conta">Tipo de conta aprovado no G3</Label>
                      <select
                        id="tipo-conta"
                        name="tipo_conta"
                        required
                        defaultValue=""
                        className="w-full rounded-md border bg-background p-2"
                      >
                        <option value="">Selecione o tipo de conta</option>
                        {accountTypesFor(overview, challenge.provider).map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {tipo}
                          </option>
                        ))}
                      </select>
                    </div>
                    <fieldset className="space-y-2">
                      <legend className="font-medium">Declarações de tratamento de dados</legend>
                      {[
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
                      ].map(([field, label]) => (
                        <label key={field} className="flex items-start gap-2 text-sm">
                          <input name={field} type="checkbox" required className="mt-1" />
                          {label}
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
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={busy || uncertain}>
                    {challenge.action === "apagar" ? "Confirmar exclusão" : "Confirmar operação"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setChallenge(null);
                      setMessage("");
                      originRef.current?.focus();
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
