import { useEffect, useRef, useState } from "react";
import { TotpChallenge } from "@/components/auth/TotpChallenge";
import { PasskeyGuide } from "@/components/auth/PasskeyGuide";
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
  const [supported, setSupported] = useState<boolean | null>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const challengeArea = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const messageArea = useRef<HTMLParagraphElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusIntent = useRef<"confirm" | "challenge" | "remove" | "add" | "message" | null>(null);
  const focusKey = useRef<string | null>(null);
  useEffect(() => {
    const target =
      focusIntent.current === "confirm"
        ? confirmButton.current
        : focusIntent.current === "challenge"
          ? challengeArea.current
          : focusIntent.current === "remove" && focusKey.current
            ? removeButtons.current.get(focusKey.current)
            : focusIntent.current === "add"
              ? addButton.current
              : focusIntent.current === "message"
                ? messageArea.current
                : null;
    if (target && !(target instanceof HTMLButtonElement && target.disabled)) {
      target.focus();
      focusIntent.current = null;
    }
  }, [selected, challenge, keys, busy, message]);
  useEffect(() => {
    setSupported(supportsPasskeys());
  }, []);
  async function requestRemoval(keyId: string) {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      focusIntent.current = "challenge";
      setChallenge({ factorId: await verifiedTotpFactor(), keyId });
    } catch {
      focusIntent.current = "confirm";
      setFailed(true);
      setMessage(
        "Não foi possível confirmar o autenticador. Confira a configuração e tente novamente.",
      );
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
      setMessage(named === false ? "Passkey cadastrada, mas o nome não foi salvo." : success);
      if (named !== undefined) setName("");
      try {
        setKeys(await listPasskeys());
      } catch {
        focusIntent.current = "message";
        setKeys(null);
        setFailed(true);
        setMessage(
          "A operação foi concluída, mas a lista não pôde ser atualizada. Consulte novamente.",
        );
      }
    } catch {
      focusIntent.current = "message";
      setKeys(null);
      setFailed(true);
      setMessage(
        "Não foi possível concluir a operação. Atualize a página e confira suas passkeys.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function retryList() {
    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      setKeys(await listPasskeys());
      focusIntent.current = "add";
    } catch {
      focusIntent.current = "message";
      setFailed(true);
      setMessage("Não foi possível consultar as chaves de acesso.");
    } finally {
      setBusy(false);
    }
  }
  if (!passkeysEnabled) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Chaves de acesso</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>
          Use uma chave de acesso para entrar com o desbloqueio do dispositivo. Mantenha sua senha e
          o autenticador disponíveis para recuperação.
        </p>
        <p>
          Em computadores compartilhados, use seu aparelho pessoal ou senha, com 2FA se configurado,
          e encerre a sessão ao sair.
        </p>
        <PasskeyGuide />
        {supported === null ? (
          <p role="status">Verificando suporte a chaves de acesso…</p>
        ) : !supported ? (
          <p role="status">Este navegador ou contexto não oferece suporte a passkeys.</p>
        ) : (
          <>
            {keys === null && !failed && <p role="status">Consultando passkeys…</p>}
            {keys === null && failed && (
              <Button variant="outline" disabled={busy} onClick={() => void retryList()}>
                Consultar chaves novamente
              </Button>
            )}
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
                  {challenge?.keyId === key.id ? null : selected === key.id ? (
                    <>
                      <p>Remover esta passkey? Você precisará de outro método para entrar.</p>
                      <Button
                        ref={confirmButton}
                        variant="destructive"
                        disabled={busy}
                        onClick={() => void requestRemoval(key.id)}
                      >
                        Verificar e remover
                      </Button>{" "}
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          focusKey.current = key.id;
                          focusIntent.current = "remove";
                          setSelected(null);
                        }}
                      >
                        Cancelar
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        ref={(element) => {
                          if (element) removeButtons.current.set(key.id, element);
                          else removeButtons.current.delete(key.id);
                        }}
                        variant="outline"
                        disabled={busy || (keys?.length ?? 0) <= 1}
                        onClick={() => {
                          focusIntent.current = "confirm";
                          setSelected(key.id);
                        }}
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
            <Label htmlFor="passkey-name">Nome da chave de acesso (opcional)</Label>
            <Input
              id="passkey-name"
              value={name}
              maxLength={120}
              onChange={(event) => setName(event.target.value)}
            />
            <Button
              ref={addButton}
              disabled={busy}
              onClick={() => void change(() => registerPasskey(name), "Passkey cadastrada.")}
            >
              Adicionar nova chave de acesso
            </Button>
          </>
        )}
        {challenge && (
          <div
            ref={challengeArea}
            tabIndex={-1}
            className="focus-visible:outline-2 focus-visible:outline-ring"
          >
            <TotpChallenge
              allowFactorSelection
              factorId={challenge.factorId}
              onCancel={() => {
                focusIntent.current = "confirm";
                setChallenge(null);
              }}
              onVerified={() => {
                const keyId = challenge.keyId;
                focusIntent.current = "add";
                setChallenge(null);
                setSelected(null);
                void change(() => removePasskey(keyId), "Passkey removida.");
              }}
            />
          </div>
        )}
        {message && (
          <p ref={messageArea} tabIndex={-1} role={failed ? "alert" : "status"}>
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
