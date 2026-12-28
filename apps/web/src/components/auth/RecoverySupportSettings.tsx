import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TotpChallenge } from "@/components/auth/TotpChallenge";
import { verifiedTotpFactor } from "@/services/auth/passkeys";
import { generateSupportCodes, getRecoveryRequest } from "@/services/auth/recovery-support";

export function RecoverySupportSettings({ userId }: { userId: string }) {
  const [attempt, setAttempt] = useState(0);
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    setAvailable(null);
    void getRecoveryRequest(userId)
      .then(() => {
        if (active) setAvailable(true);
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [userId, attempt]);
  const [factor, setFactor] = useState<string | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [generationFailed, setGenerationFailed] = useState(false);
  const [message, setMessage] = useState("");
  async function begin() {
    setBusy(true);
    setMessage("");
    try {
      setFactor(await verifiedTotpFactor());
    } catch {
      setGenerationFailed(true);
      setMessage(
        "Não foi possível consultar um autenticador TOTP verificado. Confira a configuração e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function generate() {
    setFactor(null);
    setBusy(true);
    setGenerationFailed(false);
    try {
      setCodes((await generateSupportCodes(userId)).codigos);
    } catch {
      setGenerationFailed(true);
      setMessage(
        "Não foi possível confirmar a geração. Se a resposta se perdeu, gere novos códigos após verificar o acesso.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Códigos para solicitar suporte</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>
          Os códigos abrem uma solicitação para análise humana. Eles não autenticam nem elevam a
          sessão.
        </p>
        {available === null ? (
          <p role="status">Consultando serviço de suporte…</p>
        ) : !available ? (
          <>
            <p role="status">Serviço de códigos de suporte indisponível neste ambiente.</p>
            <Button onClick={() => setAttempt((value) => value + 1)}>
              Tentar consultar novamente
            </Button>
          </>
        ) : codes ? (
          <>
            <p role="status">
              Guarde estes códigos em local seguro. Eles são exibidos uma única vez.
            </p>
            <ul className="select-text font-mono">
              {codes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ul>
            <Button onClick={() => setCodes(null)}>Já guardei os códigos</Button>
          </>
        ) : factor ? (
          <TotpChallenge
            factorId={factor}
            allowFactorSelection
            onCancel={() => setFactor(null)}
            onVerified={() => void generate()}
          />
        ) : (
          <>
            <p>Gerar um novo conjunto invalida os códigos anteriores.</p>
            <Button disabled={busy} onClick={() => void begin()}>
              {generationFailed ? "Tentar gerar novos códigos" : "Gerar códigos de suporte"}
            </Button>
          </>
        )}
        {message && <p role="alert">{message}</p>}
      </CardContent>
    </Card>
  );
}
