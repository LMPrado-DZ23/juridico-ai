import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyTotp } from "@/services/auth/passkeys";

export function TotpChallenge({
  factorId,
  onVerified,
  onCancel,
  allowFactorSelection = false,
}: {
  factorId: string;
  onVerified: () => void;
  onCancel: () => void;
  allowFactorSelection?: boolean;
}) {
  const [selected, setSelected] = useState(factorId);
  const [factors, setFactors] = useState<{ id: string; friendly_name?: string }[]>([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!allowFactorSelection) return;
    let active = true;
    void supabase.auth.mfa
      .listFactors()
      .then(({ data, error }) => {
        if (active && !error) setFactors(data.totp.filter((item) => item.status === "verified"));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [allowFactorSelection]);
  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        try {
          await verifyTotp(selected, code);
          onVerified();
        } catch {
          setError("Código inválido ou expirado. Tente novamente.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="text-lg font-semibold">Verificação em duas etapas</h2>
      <p>Informe o código do seu aplicativo autenticador.</p>
      {allowFactorSelection && factors.length > 1 && (
        <>
          <Label htmlFor="totp-factor">Autenticador</Label>
          <select
            id="totp-factor"
            className="w-full rounded border p-2"
            value={selected}
            onChange={(event) => {
              setSelected(event.target.value);
              setCode("");
            }}
          >
            {factors.map((factor, index) => (
              <option key={factor.id} value={factor.id}>
                {factor.friendly_name || "Autenticador " + (index + 1)}
              </option>
            ))}
          </select>
        </>
      )}
      <Label htmlFor="totp-code">Código de seis dígitos</Label>
      <Input
        id="totp-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, ""))}
      />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={busy}>
        Verificar código
      </Button>{" "}
      <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
        Cancelar
      </Button>
    </form>
  );
}
