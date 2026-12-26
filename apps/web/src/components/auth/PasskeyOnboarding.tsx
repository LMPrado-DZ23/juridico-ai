import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerPasskey } from "@/services/auth/passkeys";

export function PasskeyOnboarding({ onComplete }: { onComplete: () => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState(false);
  return (
    <section className="space-y-4">
      <p>Seu e-mail foi confirmado. Você pode cadastrar uma passkey ou continuar sem cadastrar.</p>
      <p>
        Em computadores compartilhados, evite salvar a passkey no dispositivo. Use seu dispositivo
        pessoal ou senha com 2FA.
      </p>
      {!created && (
        <>
          <Label htmlFor="onboarding-passkey-name">Nome da passkey (opcional)</Label>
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
            Cadastrar passkey
          </Button>
        </>
      )}
      {message && <p role={created ? "status" : "alert"}>{message}</p>}
      <Button variant="outline" disabled={busy} onClick={onComplete}>
        {created ? "Continuar para o sistema" : "Continuar sem cadastrar"}
      </Button>
    </section>
  );
}
