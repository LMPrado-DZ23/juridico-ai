import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerPasskey } from "@/services/auth/passkeys";
import { PasskeyGuide } from "@/components/auth/PasskeyGuide";

export function PasskeyOnboarding({ onComplete }: { onComplete: () => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(false);
  const continueButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (created) continueButton.current?.focus();
  }, [created]);
  return (
    <section className="space-y-4">
      <p>
        Seu e-mail foi confirmado. Você pode criar uma chave de acesso agora ou continuar depois.
      </p>
      <p>
        Em computadores compartilhados, evite salvar a chave no dispositivo. Use seu aparelho
        pessoal ou sua senha, com 2FA se estiver configurado, e encerre a sessão ao sair.
      </p>
      {!created && (
        <>
          <PasskeyGuide />
          <Label htmlFor="onboarding-passkey-name">Nome da chave de acesso (opcional)</Label>
          <Input
            id="onboarding-passkey-name"
            value={name}
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Meu notebook"
          />
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setMessage("");
              try {
                const named = await registerPasskey(name);
                setCreated(true);
                setMessage(
                  named ? "Passkey cadastrada." : "Passkey cadastrada, mas o nome não foi salvo.",
                );
              } catch {
                setMessage(
                  "Não foi possível cadastrar a passkey. Você pode tentar novamente depois.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            Criar chave de acesso
          </Button>
        </>
      )}
      {message && <p role={created ? "status" : "alert"}>{message}</p>}
      <Button ref={continueButton} variant="outline" disabled={busy} onClick={onComplete}>
        {created ? "Continuar para o sistema" : "Agora não"}
      </Button>
    </section>
  );
}
