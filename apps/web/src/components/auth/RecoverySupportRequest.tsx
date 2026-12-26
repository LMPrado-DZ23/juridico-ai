import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { withSessionTimeout } from "@/services/auth/session-timeout";
import {
  getRecoveryRequest,
  requestRecovery,
  type RecoveryRequest,
} from "@/services/auth/recovery-support";

export function RecoverySupportRequest({ onBack }: { onBack: () => void }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [request, setRequest] = useState<RecoveryRequest | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [uncertain, setUncertain] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const generation = useRef(0);
  const submitting = useRef(false);
  const invalidateGeneration = useCallback(() => {
    ++generation.current;
  }, []);
  useEffect(() => {
    const ticket = ++generation.current;
    const current = () => ticket === generation.current;
    setReady(false);
    setMessage("");
    setUserId(null);
    setRequest(null);
    void (async () => {
      try {
        const { data, error } = await withSessionTimeout(supabase.auth.getSession());
        if (error || !data.session) throw new Error();
        const id = data.session.user.id;
        const latest = await getRecoveryRequest(id);
        if (!current()) return;
        setUserId(id);
        setRequest(latest);
        setReady(true);
        if (uncertain && !latest) {
          setMessage(
            "Nenhuma solicitação foi localizada. Confira o estado antes de enviar um novo código.",
          );
        }
      } catch {
        if (current()) setMessage("Não foi possível consultar a solicitação. Tente novamente.");
      }
    })();
    return invalidateGeneration;
  }, [attempt, uncertain, invalidateGeneration]);
  function retryConsultation() {
    if (submitting.current) return;
    setAttempt((value) => value + 1);
  }
  async function submit() {
    if (!userId || submitting.current || !ready || !/^[0-9a-f]{32}$/i.test(code)) return;
    submitting.current = true;
    setBusy(true);
    setMessage("");
    const ticket = generation.current;
    try {
      const result = await requestRecovery(userId, code);
      if (ticket !== generation.current) return;
      setRequest(result);
      setCode("");
    } catch {
      if (ticket !== generation.current) return;
      setCode("");
      // Reconsulta antes de permitir nova tentativa. O POST pode ter sido aceito.
      setUncertain(true);
      setAttempt((value) => value + 1);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Solicitar recuperação ao suporte</h2>
      <p>
        O código abre uma solicitação para análise humana. A decisão não concede acesso nem
        substitui o segundo fator.
      </p>
      {request ? (
        <div className="space-y-2">
          <p role="status">
            Solicitação {request.id} · {request.status}
          </p>
          {request.status !== "pendente" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setRequest(null);
                setUncertain(false);
                setMessage("");
              }}
            >
              Iniciar nova solicitação
            </Button>
          )}
        </div>
      ) : (
        ready && (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <Label htmlFor="support-code">Código de suporte (32 caracteres)</Label>
            <Input
              id="support-code"
              type="password"
              autoComplete="off"
              value={code}
              minLength={32}
              maxLength={32}
              pattern="[0-9A-Fa-f]{32}"
              required
              onChange={(event) => setCode(event.target.value)}
            />
            <Button type="submit" disabled={busy}>
              Enviar solicitação
            </Button>
          </form>
        )
      )}
      {!ready && !message && <p role="status">Consultando solicitação…</p>}
      {message && <p role="alert">{message}</p>}
      <Button type="button" variant="outline" disabled={busy} onClick={retryConsultation}>
        Consultar novamente
      </Button>{" "}
      <Button type="button" variant="outline" disabled={busy} onClick={onBack}>
        Voltar ao autenticador
      </Button>
    </section>
  );
}
