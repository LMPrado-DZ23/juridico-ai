import { useEffect, useState } from "react";
import { TotpChallenge } from "@/components/auth/TotpChallenge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  listPasskeys,
  passkeysEnabled,
  registerPasskey,
  removePasskey,
  supportsPasskeys,
  verifiedTotpFactor,
  type Passkey,
} from "@/services/auth/passkeys";

export function PasskeySecurity() {
  const [name, setName] = useState("");
  const [keys, setKeys] = useState<Passkey[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<{ factorId: string; keyId: string } | null>(null);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    setSupported(supportsPasskeys());
  }, []);
  async function requestRemoval(keyId: string) {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      setChallenge({ factorId: await verifiedTotpFactor(), keyId });
    } catch {
      setFailed(true);
      setMessage("Configure um autenticador em duas etapas antes de remover uma passkey.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!passkeysEnabled || !supported) return;
    let active = true;
    void listPasskeys()
      .then((items) => {
        if (active) setKeys(items);
      })
      .catch(() => {
        if (active) {
          setFailed(true);
          setMessage("Não foi possível consultar as passkeys.");
        }
      });
    return () => {
      active = false;
    };
  }, [supported]);
  async function change(action: () => Promise<void | boolean>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      const named = await action();
      setSelected(null);
      setKeys(await listPasskeys());
      setMessage(named === false ? "Passkey cadastrada, mas o nome não foi salvo." : success);
      if (named !== undefined) setName("");
    } catch {
      setFailed(true);
      setMessage(
        "Não foi possível concluir a operação. Atualize a página e confira suas passkeys.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!passkeysEnabled) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Passkeys e segurança da conta</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>
          Use uma passkey para entrar com o desbloqueio do dispositivo. Mantenha sua senha e o
          autenticador disponíveis para recuperação.
        </p>
        <p>Em computadores compartilhados, use seu dispositivo pessoal ou senha com 2FA.</p>
        {!supported ? (
          <p role="status">Este navegador ou contexto não oferece suporte a passkeys.</p>
        ) : (
          <>
            {keys === null && !failed && <p role="status">Consultando passkeys…</p>}
            {keys?.length === 0 && <p>Nenhuma passkey cadastrada.</p>}
            <ul className="space-y-2">
              {keys?.map((key) => (
                <li key={key.id} className="space-y-2 rounded border p-3">
                  <p>
                    {key.friendly_name || "Passkey"} · criada em{" "}
                    {new Date(key.created_at).toLocaleDateString("pt-BR")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Última utilização{" "}
                    {key.last_used_at
                      ? new Date(key.last_used_at).toLocaleString("pt-BR")
                      : "não informada"}
                  </p>
                  {selected === key.id ? (
                    <>
                      <p>Remover esta passkey? Você precisará de outro método para entrar.</p>
                      <Button
                        variant="destructive"
                        disabled={busy}
                        onClick={() => void requestRemoval(key.id)}
                      >
                        Verificar e remover
                      </Button>{" "}
                      <Button variant="outline" disabled={busy} onClick={() => setSelected(null)}>
                        Cancelar
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        disabled={busy || (keys?.length ?? 0) <= 1}
                        onClick={() => setSelected(key.id)}
                      >
                        Remover passkey
                      </Button>
                      {(keys?.length ?? 0) <= 1 && (
                        <p className="text-sm text-muted-foreground">
                          A última passkey é preservada porque não há comprovação de outro método
                          primário.
                        </p>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
            <Label htmlFor="passkey-name">Nome da passkey (opcional)</Label>
            <Input
              id="passkey-name"
              value={name}
              maxLength={120}
              onChange={(event) => setName(event.target.value)}
            />
            <Button
              disabled={busy}
              onClick={() => void change(() => registerPasskey(name), "Passkey cadastrada.")}
            >
              Cadastrar passkey
            </Button>
          </>
        )}
        {challenge && (
          <TotpChallenge
            allowFactorSelection
            factorId={challenge.factorId}
            onCancel={() => setChallenge(null)}
            onVerified={() => {
              const keyId = challenge.keyId;
              setChallenge(null);
              void change(() => removePasskey(keyId), "Passkey removida.");
            }}
          />
        )}
        {message && <p role={failed ? "alert" : "status"}>{message}</p>}
      </CardContent>
    </Card>
  );
}
