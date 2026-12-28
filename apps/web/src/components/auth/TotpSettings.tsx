import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TotpChallenge } from "@/components/auth/TotpChallenge";
import { verifiedTotpFactor } from "@/services/auth/passkeys";

export function TotpSettings() {
  const [count, setCount] = useState<number | null>(null);
  const [enrollment, setEnrollment] = useState<{ id: string; qr: string } | null>(null);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void supabase.auth.mfa
      .listFactors()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setError("Não foi possível consultar o autenticador.");
          return;
        }
        setCount(data.totp.filter((factor) => factor.status === "verified").length);
      })
      .catch(() => {
        if (active) setError("Não foi possível consultar o autenticador.");
      });
    return () => {
      active = false;
    };
  }, []);
  async function enroll() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" });
      if (error || !data || data.type !== "totp") throw new Error();
      const qr = data.totp.qr_code;
      setEnrollment({
        id: data.id,
        qr: qr.startsWith("data:image/svg+xml")
          ? qr
          : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr),
      });
    } catch {
      setError("Não foi possível iniciar a configuração do autenticador.");
    } finally {
      setBusy(false);
    }
  }
  async function startBackup() {
    setBusy(true);
    setError("");
    try {
      setChallenge(await verifiedTotpFactor());
    } catch {
      setError("Não foi possível verificar o autenticador existente.");
    } finally {
      setBusy(false);
    }
  }
  async function cancel() {
    if (!enrollment) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: enrollment.id });
      if (error)
        setError("Não foi possível cancelar o fator pendente. Confira a configuração no provedor.");
    } catch {
      setError("Não foi possível cancelar o fator pendente.");
    } finally {
      setEnrollment(null);
      setBusy(false);
    }
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Autenticador em duas etapas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {count === null && !error && <p role="status">Consultando autenticador…</p>}
        {count !== null && !enrollment && !challenge && (
          <>
            <p>
              {count
                ? "Autenticadores configurados. Guarde um segundo fator em outro dispositivo."
                : "Configure um autenticador para proteger sua conta."}
            </p>
            <Button disabled={busy} onClick={() => (count ? void startBackup() : void enroll())}>
              {count ? "Adicionar autenticador de reserva" : "Configurar autenticador"}
            </Button>
          </>
        )}
        {challenge && (
          <TotpChallenge
            factorId={challenge}
            allowFactorSelection
            onCancel={() => setChallenge(null)}
            onVerified={() => {
              setChallenge(null);
              void enroll();
            }}
          />
        )}
        {enrollment && (
          <>
            <p>Leia o QR code com seu aplicativo autenticador e confirme o código gerado.</p>
            <img
              src={enrollment.qr}
              alt="QR code para configurar o autenticador"
              className="h-48 w-48"
            />
            <TotpChallenge
              factorId={enrollment.id}
              onVerified={() => {
                setEnrollment(null);
                setCount((value) => (value ?? 0) + 1);
                setError("");
              }}
              onCancel={() => void cancel()}
            />
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <p className="text-sm text-muted-foreground">
          Códigos de recuperação nativos ainda não estão disponíveis para este fluxo.
        </p>
      </CardContent>
    </Card>
  );
}
