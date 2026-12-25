import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type KeyAction, type KeyOverview, type Provider } from "./contracts";
import { KeyServiceError, tenantKeyService } from "./service";

const names: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  deepseek: "DeepSeek",
};
type Challenge = { action: KeyAction; provider: Provider; id: string };

export function TenantKeyPage() {
  const { loading, isAuthenticated, hasProfileError, profile } = useAuth();
  if (loading) return <p role="status">Validando sessão…</p>;
  if (hasProfileError || !isAuthenticated || profile?.role?.name !== "admin_empresa") {
    return <p role="alert">Acesso restrito ao administrador da empresa.</p>;
  }
  return <TenantKeyControls key={profile.company_id} />;
}

function TenantKeyControls() {
  const online = useOnlineStatus();
  const [overview, setOverview] = useState<KeyOverview | null>(null);
  const [state, setState] = useState<"loading" | "blocked" | "ready">("loading");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    setOverview(null);
    setChallenge(null);
    if (!online) {
      setState("blocked");
      return () => {
        current = false;
      };
    }
    setState("loading");
    tenantKeyService
      .overview()
      .then((result) => {
        if (current) {
          setOverview(result);
          setState("ready");
        }
      })
      .catch(() => {
        if (current) setState("blocked");
      });
    return () => {
      current = false;
    };
  }, [online, revision]);

  async function start(action: KeyAction, provider: Provider) {
    if (busy || !online || state !== "ready") return;
    setBusy(true);
    setMessage("");
    setChallenge(null);
    try {
      const result = await tenantKeyService.challenge(action, provider);
      setChallenge({ action, provider, id: result.desafio_id });
    } catch (error) {
      if (error instanceof KeyServiceError && error.kind === "bloqueado") setState("blocked");
      setMessage("Não foi possível iniciar a verificação MFA. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge || busy || !online) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const code = String(data.get("codigo") ?? "");
    const key = String(data.get("chave") ?? "");
    const consent = data.get("aceite") === "on";
    if (
      !/^\d{6}$/.test(code) ||
      (challenge.action !== "apagar" && (key.length < 8 || key.length > 4096 || !consent))
    ) {
      setMessage("Confira o código MFA, a chave e o aceite solicitado.");
      return;
    }
    const common = { provedor: challenge.provider, desafio_id: challenge.id, codigo_mfa: code };
    const operation =
      challenge.action === "apagar"
        ? { ...common, acao: "apagar" as const }
        : { ...common, acao: challenge.action, chave: key, aceite_lgpd: true as const };
    form.reset();
    setBusy(true);
    setMessage("");
    setChallenge(null);
    try {
      await tenantKeyService.mutate(operation);
      setMessage("Operação confirmada pelo servidor.");
      setRevision((n) => n + 1);
    } catch (error) {
      if (error instanceof KeyServiceError && error.kind === "bloqueado") setState("blocked");
      setMessage(
        error instanceof KeyServiceError && error.kind === "mfa"
          ? "MFA inválido ou desafio expirado. Inicie uma nova verificação."
          : error instanceof KeyServiceError && error.kind === "provedor"
            ? "O provedor recusou a chave ou a validação. Inicie uma nova verificação."
            : "Não foi possível confirmar a operação. Consulte o estado antes de tentar novamente.",
      );
      setRevision((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="space-y-2 border-b pb-5">
        <p className="text-sm text-muted-foreground">Configurações da empresa</p>
        <h1 className="text-2xl font-semibold">Chaves próprias de IA</h1>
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
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}
      {!online ? (
        <p role="alert">Offline. Conecte-se para gerenciar chaves.</p>
      ) : state === "loading" ? (
        <p role="status">Consultando o servidor…</p>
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
            {overview.provedores_permitidos.map((provider) => {
              const key = overview.chaves.find((item) => item.provedor === provider);
              return (
                <div key={provider} className="space-y-3 rounded-md border p-4">
                  <h3 className="font-medium">{names[provider]}</h3>
                  <p>
                    {key
                      ? `Chave cadastrada · final ${key.ultimos_quatro}`
                      : "Sem chave cadastrada"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={busy}
                      onClick={() => void start(key ? "trocar" : "cadastrar", provider)}
                    >
                      {key ? "Trocar" : "Cadastrar"}
                    </Button>
                    {key && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => void start("apagar", provider)}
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
                onSubmit={submit}
                className="space-y-4 rounded-md border p-4"
              >
                <h2 className="font-semibold">
                  Confirmar {challenge.action} · {names[challenge.provider]}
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
                    <label className="flex items-start gap-2 text-sm">
                      <input name="aceite" type="checkbox" required className="mt-1" />
                      Declaro que a conta contratada atende aos requisitos de tratamento de dados e
                      está configurada conforme as condições LGPD aplicáveis.
                    </label>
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
                  <Button type="submit" disabled={busy}>
                    {challenge.action === "apagar" ? "Confirmar exclusão" : "Confirmar operação"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setChallenge(null);
                      setMessage("");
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
